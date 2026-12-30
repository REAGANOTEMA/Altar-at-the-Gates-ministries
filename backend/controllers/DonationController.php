<?php
declare(strict_types=1);

class DonationController {
    public static function initiate(?PDO $pdo): void {
        $cfg = app_config();
        $pesapal = $cfg['pesapal'] ?? [];
        $enabled = !empty($pesapal['enabled']) && !empty($pesapal['consumer_key']) && !empty($pesapal['consumer_secret']);
        if (!$pdo) json_response(['message' => 'Database not configured'], 500);
        $d = get_json_body();
        require_fields($d, ['donor_name','email','amount','currency','purpose']);
        $amount = (float)$d['amount'];
        if ($amount <= 0) json_response(['message' => 'Invalid amount'], 422);
        $email = strtolower(sanitize_string($d['email']));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_response(['message' => 'Invalid email'], 422);
        if (empty($d['consent'])) json_response(['message'=>'Please consent to be contacted regarding this giving request.'],422);

        $ref = 'AATG-' . date('YmdHis') . '-' . strtoupper(bin2hex(random_bytes(3)));
        $now = now_sql();
        $stmt = $pdo->prepare("INSERT INTO donations (donor_name,email,phone,country,amount,currency,purpose,message,is_monthly,is_anonymous,consent,status,merchant_reference,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([
            sanitize_string($d['donor_name']), $email, sanitize_string($d['phone'] ?? ''), sanitize_string($d['country'] ?? ''),
            $amount, sanitize_string($d['currency'] ?? 'UGX'), sanitize_string($d['purpose'] ?? 'General Ministry Donation'),
            trim((string)($d['message'] ?? '')), !empty($d['is_monthly'])?1:0, !empty($d['is_anonymous'])?1:0, !empty($d['consent'])?1:0,
            'awaiting_response', $ref, $now, $now
        ]);
        $donationId = (int)$pdo->lastInsertId();
        audit_log($pdo, null, 'giving_request_submitted', 'donation', $donationId, ['reference'=>$ref]);
        self::notifyGivingRoles($pdo, $ref, sanitize_string($d['donor_name']), $amount, sanitize_string($d['currency'] ?? 'UGX'));

        if (!$enabled) {
            json_response([
                'ok' => true,
                'reference' => $ref,
                'status' => 'awaiting_response',
                'message' => 'Thank you. Your giving request has been sent securely to the ministry finance/board team. An authorized team member will contact you before sharing any official giving account details.'
            ], 201);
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
            json_response(['message'=>'Could not initiate Pesapal payment. Please contact ministry support.'], 500);
        }
    }

    public static function callback(?PDO $pdo): void {
        $tracking = sanitize_string($_GET['OrderTrackingId'] ?? '');
        $ref = sanitize_string($_GET['OrderMerchantReference'] ?? '');
        $cfg = app_config();
        $frontend = $cfg['frontend_url'];
        if ($pdo && $tracking) {
            try { self::verifyAndUpdate($pdo, $tracking, $ref); } catch (Throwable $e) { }
        }
        $status = 'pending';
        if ($pdo && $ref) {
            try { $s = $pdo->prepare("SELECT status FROM donations WHERE merchant_reference=? LIMIT 1"); $s->execute([$ref]); $status = $s->fetchColumn() ?: 'pending'; } catch(Throwable $e){}
        }
        $dest = $frontend . '/#/give?reference=' . urlencode($ref) . '&status=' . urlencode((string)$status);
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
                try { self::verifyAndUpdate($pdo, $tracking, $ref); } catch(Throwable $e) { json_response(['status'=>500,'message'=>'IPN processing failed'],500); }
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
        require_role($user, ['super_admin','founder','executive_director','board_chair','committee_chair','assistant_chair','board_member','finance_officer','accountant','ministry_admin']);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try {
            $columns = has_col($pdo,'donations','country') ? 'country,' : "'' AS country,";
            $columns .= has_col($pdo,'donations','responded_at') ? 'responded_at,' : 'NULL AS responded_at,';
            $columns .= has_col($pdo,'donations','response_note') ? 'response_note,' : 'NULL AS response_note,';
            $sql = "SELECT id,donor_name,email,phone,{$columns}amount,currency,purpose,status,merchant_reference,order_tracking_id,created_at,updated_at FROM donations ORDER BY id DESC LIMIT 300";
            json_response(['data'=>$pdo->query($sql)->fetchAll()]);
        }
        catch(Throwable $e){ app_log('admin_donations_read_failed', ['error' => get_class($e)]); json_response(['message' => 'Unable to load donations.'], 503); }
    }

    public static function adminUpdate(?PDO $pdo, int $donationId): void {
        $user = require_auth($pdo);
        require_role($user, ['super_admin','founder','executive_director','board_chair','committee_chair','assistant_chair','board_member','finance_officer','accountant','ministry_admin']);
        if (!$pdo) json_response(['message'=>'Database not configured'],500);
        if ($donationId < 1) json_response(['message'=>'Invalid giving request.'],422);
        $d = get_json_body();
        $status = sanitize_string($d['status'] ?? '');
        $allowed = ['awaiting_response','responded','accounts_shared','payment_confirmed','cancelled','completed','failed','pending'];
        if (!in_array($status,$allowed,true)) json_response(['message'=>'Invalid giving request status.'],422);
        $note = trim((string)($d['response_note'] ?? ''));
        if (app_mb_strlen($note)>5000) json_response(['message'=>'The response note is too long.'],422);
        try {
            $responded = in_array($status,['responded','accounts_shared','payment_confirmed','completed'],true) ? 1 : 0;
            $pdo->beginTransaction();
            $stmt = $pdo->prepare("UPDATE donations SET status=?, response_note=?, responded_at=?, updated_at=? WHERE id=?");
            $stmt->execute([$status,$note ?: null,$responded ? now_sql() : null,now_sql(),$donationId]);
            if ($stmt->rowCount()===0) {
                $exists=$pdo->prepare('SELECT id FROM donations WHERE id=?');
                $exists->execute([$donationId]);
                if (!$exists->fetch()) { $pdo->rollBack(); json_response(['message'=>'Giving request not found.'],404); }
            }
            audit_log($pdo,(int)$user['id'],'giving_request_updated','donation',(string)$donationId,['status'=>$status]);
            $pdo->commit();
            json_response(['ok'=>true,'message'=>'Giving request updated.']);
        } catch(Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('giving_request_update_failed',['error'=>get_class($e)]);
            json_response(['message'=>'Could not update this giving request. Apply the latest database migration.'],503);
        }
    }

    private static function notifyGivingRoles(PDO $pdo, string $reference, string $donorName, float $amount, string $currency): void {
        $now = now_sql();
        $title = 'New giving request';
        $body = $donorName . ' requested to give ' . $currency . ' ' . number_format($amount, 2) . '. Reference: ' . $reference;
        try {
            $stmt = $pdo->prepare("INSERT INTO notifications (role_name,type,title,body,link,is_read,created_at) VALUES (?,?,?,?,?,0,?)");
            foreach (['super_admin','founder','board_chair','committee_chair','board_member','ministry_admin','finance_officer','accountant'] as $role) {
                $stmt->execute([$role,'giving_request',$title,$body,'/admin/donations',$now]);
            }
        } catch (Throwable $e) {
            app_log('giving_request_notification_failed',['error'=>get_class($e)]);
        }
    }

    private static function verifyAndUpdate(PDO $pdo, string $trackingId, string $ref = ''): void {
        $cfg = app_config(); $pesapal = $cfg['pesapal'];
        if (empty($pesapal['consumer_key']) || empty($pesapal['consumer_secret']) || empty($pesapal['enabled'])) return;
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
        if ($code >= 400) throw new RuntimeException('Pesapal error');
        return is_array($json) ? $json : [];
    }
    private static function apiGet(string $url, string $token): array {
        $ch = curl_init($url);
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER=>true,CURLOPT_HTTPHEADER=>['Accept: application/json','Authorization: Bearer '.$token],CURLOPT_TIMEOUT=>30]);
        $body = curl_exec($ch); $err = curl_error($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
        if ($body === false) throw new RuntimeException('HTTP error: '.$err);
        $json = json_decode($body, true);
        if ($code >= 400) throw new RuntimeException('Pesapal error');
        return is_array($json) ? $json : [];
    }
}
