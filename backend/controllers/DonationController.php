<?php
declare(strict_types=1);

class DonationController {
    public static function initiate(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Database not configured'], 500);
        $d = get_json_body();
        require_fields($d, ['donor_name','email','amount','currency','purpose']);
        $amount = (float)$d['amount'];
        if ($amount <= 0) json_response(['message' => 'Invalid amount'], 422);
        $email = strtolower(sanitize_string($d['email']));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_response(['message' => 'Invalid email'], 422);

        $ref = 'AATG-' . date('YmdHis') . '-' . strtoupper(bin2hex(random_bytes(3)));
        $now = now_sql();
        $stmt = $pdo->prepare("INSERT INTO donations (donor_name,email,phone,country,amount,currency,purpose,message,is_monthly,is_anonymous,consent,status,merchant_reference,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([
            sanitize_string($d['donor_name']), $email, sanitize_string($d['phone'] ?? ''), sanitize_string($d['country'] ?? ''),
            $amount, sanitize_string($d['currency'] ?? 'UGX'), sanitize_string($d['purpose'] ?? 'General Ministry Donation'),
            trim((string)($d['message'] ?? '')), !empty($d['is_monthly'])?1:0, !empty($d['is_anonymous'])?1:0, !empty($d['consent'])?1:0,
            'pending', $ref, $now, $now
        ]);
        $donationId = (int)$pdo->lastInsertId();

        $cfg = app_config();
        $pesapal = $cfg['pesapal'];
        if (empty($pesapal['consumer_key']) || empty($pesapal['consumer_secret'])) {
            audit_log($pdo, null, 'donation_initiated_no_pesapal', 'donation', $donationId, ['reference'=>$ref]);
            json_response(['ok'=>true,'reference'=>$ref,'message'=>'Pesapal credentials are not configured. Donation recorded as pending. Please configure PESAPAL_CONSUMER_KEY/SECRET or use Mobile Money.'], 200);
        }

        try {
            $token = self::getToken($pesapal);
            $ipnId = $pesapal['ipn_id'] ?: self::ensureIpn($pesapal, $token);
            $callback = $pesapal['callback_url'] ?: ($cfg['app_url'] . '/backend/api/index.php/donations/callback');
            $payload = [
                'id' => $ref,
                'currency' => sanitize_string($d['currency'] ?? 'UGX'),
                'amount' => $amount,
                'description' => sanitize_string($d['purpose'] ?? 'Ministry Donation'),
                'callback_url' => $callback,
                'notification_id' => $ipnId,
                'billing_address' => [
                    'email_address' => $email,
                    'phone_number' => sanitize_string($d['phone'] ?? ''),
                    'country_code' => '',
                    'first_name' => sanitize_string($d['donor_name']),
                    'last_name' => '',
                    'line_1' => sanitize_string($d['country'] ?? ''),
                    'city' => '',
                    'state' => '',
                    'postal_code' => '',
                    'zip_code' => ''
                ]
            ];
            $res = self::apiPost(self::baseUrl($pesapal) . '/Transactions/SubmitOrderRequest', $payload, $token);
            $orderTrackingId = $res['order_tracking_id'] ?? null;
            $redirectUrl = $res['redirect_url'] ?? null;
            $pdo->prepare("UPDATE donations SET order_tracking_id=?, ipn_id=?, updated_at=? WHERE id=?")->execute([$orderTrackingId, $ipnId, now_sql(), $donationId]);
            $pdo->prepare("INSERT INTO payment_transactions (donation_id, merchant_reference, order_tracking_id, status, amount, currency, provider, raw_request, raw_response, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
                ->execute([$donationId,$ref,$orderTrackingId,'pending',$amount,sanitize_string($d['currency'] ?? 'UGX'),'pesapal',json_encode($payload),json_encode($res),now_sql(),now_sql()]);
            audit_log($pdo, null, 'donation_initiated', 'donation', $donationId, ['reference'=>$ref]);
            json_response(['ok'=>true,'reference'=>$ref,'order_tracking_id'=>$orderTrackingId,'redirect_url'=>$redirectUrl]);
        } catch (Throwable $e) {
            $pdo->prepare("UPDATE donations SET status='failed', updated_at=? WHERE id=?")->execute([now_sql(), $donationId]);
            json_response(['message'=>'Could not initiate Pesapal payment: '.$e->getMessage()], 500);
        }
    }

    public static function callback(?PDO $pdo): void {
        // Pesapal redirects user here with OrderTrackingId, OrderMerchantReference
        $tracking = sanitize_string($_GET['OrderTrackingId'] ?? '');
        $ref = sanitize_string($_GET['OrderMerchantReference'] ?? '');
        $cfg = app_config();
        $frontend = $cfg['frontend_url'];
        if ($pdo && $tracking) {
            try { self::verifyAndUpdate($pdo, $tracking, $ref); } catch (Throwable $e) { /* continue redirect */ }
        }
        $status = 'pending';
        if ($pdo && $ref) {
            try { $s = $pdo->prepare("SELECT status FROM donations WHERE merchant_reference=? LIMIT 1"); $s->execute([$ref]); $status = $s->fetchColumn() ?: 'pending'; } catch(Throwable $e){}
        }
        $dest = $frontend . '/give/success?reference=' . urlencode($ref) . '&status=' . urlencode((string)$status);
        header('Location: ' . $dest);
        exit;
    }

    public static function ipn(?PDO $pdo): void {
        $tracking = sanitize_string($_GET['OrderTrackingId'] ?? $_POST['OrderTrackingId'] ?? '');
        $ref = sanitize_string($_GET['OrderMerchantReference'] ?? $_POST['OrderMerchantReference'] ?? '');
        $notificationType = sanitize_string($_GET['OrderNotificationType'] ?? $_POST['OrderNotificationType'] ?? '');
        if ($pdo) {
            try {
                $pdo->prepare("INSERT INTO payment_webhooks (provider,order_tracking_id,merchant_reference,notification_type,payload,created_at) VALUES ('pesapal',?,?,?,?,?)")
                    ->execute([$tracking,$ref,$notificationType,file_get_contents('php://input') ?: json_encode($_GET), now_sql()]);
            } catch(Throwable $e){}
            if ($tracking) {
                try { self::verifyAndUpdate($pdo, $tracking, $ref); } catch(Throwable $e) { json_response(['status'=>500,'message'=>$e->getMessage()],500); }
            }
        }
        json_response(['orderNotificationType'=>$notificationType,'orderTrackingId'=>$tracking,'orderMerchantReference'=>$ref,'status'=>200]);
    }

    public static function status(?PDO $pdo, string $reference): void {
        if (!$pdo) json_response(['message'=>'Database not configured'],500);
        $stmt = $pdo->prepare("SELECT merchant_reference,status,amount,currency,purpose,order_tracking_id,updated_at FROM donations WHERE merchant_reference=? LIMIT 1");
        $stmt->execute([$reference]);
        $row = $stmt->fetch();
        if (!$row) json_response(['message'=>'Not found'],404);
        json_response(['data'=>$row]);
    }

    public static function adminList(?PDO $pdo): void {
        $user = require_auth($pdo);
        require_role($user, ['super_admin','founder','executive_director','finance_officer','accountant','ministry_admin']);
        try { json_response(['data'=>$pdo->query("SELECT id,donor_name,email,phone,amount,currency,purpose,status,merchant_reference,order_tracking_id,created_at FROM donations ORDER BY id DESC LIMIT 300")->fetchAll()]); }
        catch(Throwable $e){ json_response(['data'=>[]]); }
    }

    private static function verifyAndUpdate(PDO $pdo, string $trackingId, string $ref = ''): void {
        $cfg = app_config(); $pesapal = $cfg['pesapal'];
        if (empty($pesapal['consumer_key']) || empty($pesapal['consumer_secret'])) return;
        $token = self::getToken($pesapal);
        $url = self::baseUrl($pesapal) . '/Transactions/GetTransactionStatus?orderTrackingId=' . urlencode($trackingId);
        $res = self::apiGet($url, $token);
        $status = strtolower((string)($res['payment_status_description'] ?? $res['status'] ?? 'pending'));
        $mapped = str_contains($status,'complet') ? 'completed' : (str_contains($status,'fail') ? 'failed' : (str_contains($status,'revers') ? 'reversed' : 'pending'));
        $ref = $ref ?: sanitize_string($res['merchant_reference'] ?? '');
        if ($ref) {
            $pdo->prepare("UPDATE donations SET status=?, order_tracking_id=?, payment_method=?, updated_at=? WHERE merchant_reference=?")
                ->execute([$mapped, $trackingId, sanitize_string($res['payment_method'] ?? ''), now_sql(), $ref]);
            $pdo->prepare("UPDATE payment_transactions SET status=?, raw_status_response=?, updated_at=? WHERE merchant_reference=?")
                ->execute([$mapped, json_encode($res), now_sql(), $ref]);
            if ($mapped === 'completed') {
                $don = $pdo->prepare("SELECT id FROM donations WHERE merchant_reference=? LIMIT 1"); $don->execute([$ref]); $donation = $don->fetch();
                if ($donation) {
                    $exists = $pdo->prepare("SELECT id FROM donation_receipts WHERE donation_id=? LIMIT 1"); $exists->execute([$donation['id']]);
                    if (!$exists->fetch()) {
                        $receiptNo = 'RCP-' . date('Y') . '-' . str_pad((string)$donation['id'], 6, '0', STR_PAD_LEFT);
                        $pdo->prepare("INSERT INTO donation_receipts (donation_id, receipt_number, issued_at, created_at) VALUES (?,?,?,?)")->execute([$donation['id'],$receiptNo,now_sql(),now_sql()]);
                    }
                }
            }
        }
    }

    private static function getToken(array $pesapal): string {
        $url = self::baseUrl($pesapal) . '/Auth/RequestToken';
        $res = self::apiPost($url, ['consumer_key'=>$pesapal['consumer_key'],'consumer_secret'=>$pesapal['consumer_secret']], null);
        $token = $res['token'] ?? null;
        if (!$token) throw new RuntimeException('Pesapal token request failed');
        return $token;
    }
    private static function ensureIpn(array $pesapal, string $token): string {
        $url = self::baseUrl($pesapal) . '/URLSetup/RegisterIPN';
        $cfg = app_config();
        $ipnUrl = $cfg['app_url'] . '/backend/api/index.php/donations/ipn';
        $res = self::apiPost($url, ['url'=>$ipnUrl,'ipn_notification_type'=>'POST'], $token);
        $id = $res['ipn_id'] ?? null;
        if (!$id) throw new RuntimeException('Failed to register Pesapal IPN');
        return $id;
    }
    private static function baseUrl(array $pesapal): string {
        return ($pesapal['env'] ?? 'sandbox') === 'live'
            ? 'https://pay.pesapal.com/v3/api'
            : 'https://cybqa.pesapal.com/pesapalv3/api';
    }
    private static function apiPost(string $url, array $payload, ?string $token): array {
        $ch = curl_init($url);
        $headers = ['Content-Type: application/json', 'Accept: application/json'];
        if ($token) $headers[] = 'Authorization: Bearer ' . $token;
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER=>true,CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>json_encode($payload),CURLOPT_HTTPHEADER=>$headers,CURLOPT_TIMEOUT=>30]);
        $body = curl_exec($ch); $err = curl_error($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
        if ($body === false) throw new RuntimeException('HTTP error: '.$err);
        $json = json_decode($body, true);
        if ($code >= 400) throw new RuntimeException('Pesapal error: ' . ($json['message'] ?? $json['error']['message'] ?? $body));
        return is_array($json) ? $json : [];
    }
    private static function apiGet(string $url, string $token): array {
        $ch = curl_init($url);
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER=>true,CURLOPT_HTTPHEADER=>['Accept: application/json','Authorization: Bearer '.$token],CURLOPT_TIMEOUT=>30]);
        $body = curl_exec($ch); $err = curl_error($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
        if ($body === false) throw new RuntimeException('HTTP error: '.$err);
        $json = json_decode($body, true);
        if ($code >= 400) throw new RuntimeException('Pesapal error: ' . ($json['message'] ?? $body));
        return is_array($json) ? $json : [];
    }
}
