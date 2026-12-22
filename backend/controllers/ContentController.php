<?php
declare(strict_types=1);

class ContentController {
    public static function heroSlides(?PDO $pdo): void {
        if (!$pdo) { json_response(['data' => []]); return; }
        try { json_response(['data' => $pdo->query("SELECT * FROM hero_slides WHERE is_active=1 ORDER BY sort_order ASC, id ASC")->fetchAll()]); }
        catch (Throwable $e) { json_response(['data' => []]); }
    }
    public static function dailyWords(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM daily_words WHERE status='published' ORDER BY published_at DESC, id DESC LIMIT 50"); }
    public static function dailyWord(?PDO $pdo, int $id): void { self::byId($pdo, 'daily_words', $id, "status='published'"); }

    public static function events(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM events WHERE is_published=1 ORDER BY COALESCE(start_date,'9999-12-31') ASC, id DESC LIMIT 100"); }
    public static function event(?PDO $pdo, string $slugOrId): void { self::bySlugOrId($pdo, 'events', $slugOrId); }

    public static function missions(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM missions WHERE is_published=1 ORDER BY start_date DESC, id DESC LIMIT 100"); }
    public static function mission(?PDO $pdo, string $slugOrId): void { self::bySlugOrId($pdo, 'missions', $slugOrId); }

    public static function nationalGates(?PDO $pdo): void { self::gates($pdo, 'national'); }
    public static function internationalGates(?PDO $pdo): void { self::gates($pdo, 'international'); }
    public static function nationalGate(?PDO $pdo, string $slug): void { self::gate($pdo, 'national', $slug); }
    public static function internationalGate(?PDO $pdo, string $slug): void { self::gate($pdo, 'international', $slug); }

    public static function gates(?PDO $pdo, string $type): void {
        if (!$pdo) { json_response(['data' => []]); return; }
        $table = $type === 'international' ? 'international_gates' : 'national_gates';
        try { json_response(['data' => $pdo->query("SELECT * FROM $table WHERE is_active=1 ORDER BY sort_order ASC, id ASC")->fetchAll()]); }
        catch (Throwable $e) { json_response(['data' => []]); }
    }
    public static function gate(?PDO $pdo, string $type, string $slug): void {
        if (!$pdo) { json_response(['data' => null], 404); return; }
        $table = $type === 'international' ? 'international_gates' : 'national_gates';
        $stmt = $pdo->prepare("SELECT * FROM $table WHERE slug=? LIMIT 1"); $stmt->execute([$slug]);
        $row = $stmt->fetch(); if (!$row) { json_response(['message' => 'Not found'], 404); return; }
        json_response(['data' => $row]);
    }

    public static function leadership(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM leadership_members WHERE is_active=1 ORDER BY sort_order ASC, id ASC"); }
    public static function testimonies(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM testimonies WHERE is_approved=1 ORDER BY created_at DESC LIMIT 50"); }
    public static function settings(?PDO $pdo): void {
        if (!$pdo) { json_response(['data' => ['ministry_name' => 'Altar at the Gates Ministries Uganda']]); return; }
        try {
            $rows = $pdo->query('SELECT setting_key, setting_value FROM ministry_settings')->fetchAll();
            $out = []; foreach ($rows as $r) $out[$r['setting_key']] = $r['setting_value'];
            json_response(['data' => $out]);
        } catch (Throwable $e) { json_response(['data' => []]); }
    }

    public static function contact(?PDO $pdo): void {
        $d = get_json_body();
        require_fields($d, ['name','email','message']);
        $email = strtolower(sanitize_string($d['email'] ?? ''));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { json_response(['message' => 'Invalid email'], 422); return; }
        if (!$pdo) { json_response(['ok'=>true,'message'=>'Message received (database not configured).']); return; }
        $stmt = $pdo->prepare("INSERT INTO contact_inquiries (name,email,phone,subject,category,message,consent,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)");
        $now = now_sql();
        $stmt->execute([sanitize_string($d['name']), $email, sanitize_string($d['phone'] ?? ''), sanitize_string($d['subject'] ?? ''), sanitize_string($d['category'] ?? 'General inquiry'), trim((string)$d['message']), !empty($d['consent'])?1:0, 'new', $now, $now]);
        json_response(['ok'=>true,'message'=>'Thank you. Your message has been received.']);
    }
    public static function prayerRequest(?PDO $pdo): void {
        $d = get_json_body();
        require_fields($d, ['name','request']);
        if (!$pdo) { json_response(['ok'=>true,'message'=>'Prayer request received (database not configured).']); return; }
        $stmt = $pdo->prepare("INSERT INTO prayer_requests (name,email,phone,category,request_text,is_confidential,is_public_approved,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)");
        $now = now_sql();
        $stmt->execute([sanitize_string($d['name']), strtolower(sanitize_string($d['email'] ?? '')), sanitize_string($d['phone'] ?? ''), sanitize_string($d['category'] ?? 'General'), trim((string)$d['request']), !empty($d['is_confidential'])?1:0, 0, 'new', $now, $now]);
        json_response(['ok'=>true,'message'=>'Prayer request submitted. Our team will stand with you in prayer.']);
    }

    public static function adminOverview(?PDO $pdo): void {
        $user = require_auth($pdo);
        require_role($user, ['super_admin','founder','executive_director','board_member','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']);
        $counts = ['members'=>0,'events'=>0,'daily_words'=>0,'donations_total'=>0,'messages'=>0,'prayer_requests'=>0];
        if ($pdo) {
            foreach ([['members','users'],['events','events'],['daily_words','daily_words'],['messages','contact_inquiries'],['prayer_requests','prayer_requests']] as $pair) {
                try { $counts[$pair[0]] = (int)$pdo->query("SELECT COUNT(*) FROM {$pair[1]}")->fetchColumn(); } catch(Throwable $e) {}
            }
            try { $counts['donations_total'] = (float)$pdo->query("SELECT COALESCE(SUM(amount),0) FROM donations WHERE status='completed'")->fetchColumn(); } catch(Throwable $e) {}
        }
        json_response(['data'=>$counts, 'user'=>$user]);
    }
    public static function adminMessages(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','communications_officer','prayer_coordinator']);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try { json_response(['data'=>$pdo->query("SELECT * FROM contact_inquiries ORDER BY id DESC LIMIT 200")->fetchAll()]); } catch(Throwable $e) { json_response(['data'=>[]]); }
    }
    public static function adminUsers(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin']);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try { json_response(['data'=>$pdo->query("SELECT id,name,email,phone,country,status,created_at FROM users ORDER BY id DESC LIMIT 200")->fetchAll()]); } catch(Throwable $e) { json_response(['data'=>[]]); }
    }
    public static function adminCreateDailyWord(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','daily_word_editor','content_editor']);
        $d = get_json_body(); require_fields($d, ['title','scripture_reference','content']);
        if (!$pdo) { json_response(['message'=>'Database not configured'],500); return; }
        $stmt = $pdo->prepare("INSERT INTO daily_words (title,scripture_reference,scripture_text,content,author,prayer_points,status,is_featured,published_at,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $now = now_sql();
        $stmt->execute([sanitize_string($d['title']), sanitize_string($d['scripture_reference']), trim((string)($d['scripture_text'] ?? '')), trim((string)$d['content']), sanitize_string($d['author'] ?? $user['name']), trim((string)($d['prayer_points'] ?? '')), sanitize_string($d['status'] ?? 'published'), !empty($d['is_featured'])?1:0, $d['published_at'] ?? $now, $user['id'], $now, $now]);
        json_response(['ok'=>true,'id'=>(int)$pdo->lastInsertId()]);
    }
    public static function adminCreateEvent(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','events_manager','content_editor']);
        $d = get_json_body(); require_fields($d, ['title','start_date']);
        if (!$pdo) { json_response(['message'=>'Database not configured'],500); return; }
        $slug = sanitize_string($d['slug'] ?? '') ?: strtolower(trim(preg_replace('/[^a-z0-9]+/i','-', $d['title']), '-'));
        $now = now_sql();
        $stmt = $pdo->prepare("INSERT INTO events (title,slug,description,location,start_date,end_date,start_time,end_time,is_published,registration_enabled,is_featured,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([sanitize_string($d['title']), $slug, trim((string)($d['description'] ?? '')), sanitize_string($d['location'] ?? ''), $d['start_date'], $d['end_date'] ?: null, $d['start_time'] ?: null, $d['end_time'] ?: null, !empty($d['is_published'])?1:0, !empty($d['registration_enabled'])?1:0, !empty($d['is_featured'])?1:0, $user['id'], $now, $now]);
        json_response(['ok'=>true,'id'=>(int)$pdo->lastInsertId()]);
    }
    public static function adminSaveSettings(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin']);
        $d = get_json_body(); $settings = $d['settings'] ?? $d;
        if (!is_array($settings)) { json_response(['message'=>'Invalid settings payload'],422); return; }
        if (!$pdo) { json_response(['ok'=>true,'message'=>'Saved (no DB configured).']); return; }
        $stmt = $pdo->prepare("INSERT INTO ministry_settings (setting_key, setting_value, updated_at) VALUES (?,?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_at=VALUES(updated_at)");
        $now = now_sql();
        foreach ($settings as $k=>$v) { if (is_string($k)) $stmt->execute([$k, is_scalar($v) ? (string)$v : json_encode($v), $now]); }
        audit_log($pdo, $user['id'], 'settings_updated', 'ministry_settings', null, ['keys'=>array_keys($settings)]);
        json_response(['ok'=>true]);
    }

    private static function byId(?PDO $pdo, string $table, int $id, string $whereExtra = '1=1'): void {
        if (!$pdo) { json_response(['data'=>null],404); return; }
        $stmt = $pdo->prepare("SELECT * FROM $table WHERE id=? AND $whereExtra LIMIT 1"); $stmt->execute([$id]);
        $row = $stmt->fetch(); if (!$row) { json_response(['message'=>'Not found'],404); return; }
        json_response(['data'=>$row]);
    }
    private static function bySlugOrId(?PDO $pdo, string $table, string $slugOrId): void {
        if (!$pdo) { json_response(['data'=>null],404); return; }
        if (ctype_digit($slugOrId)) { $stmt = $pdo->prepare("SELECT * FROM $table WHERE id=? LIMIT 1"); $stmt->execute([(int)$slugOrId]); }
        else { $stmt = $pdo->prepare("SELECT * FROM $table WHERE slug=? LIMIT 1"); $stmt->execute([$slugOrId]); }
        $row = $stmt->fetch(); if (!$row) { json_response(['message'=>'Not found'],404); return; }
        json_response(['data'=>$row]);
    }
    private static function simpleList(?PDO $pdo, string $sql): void {
        if (!$pdo) { json_response(['data' => []]); return; }
        try { json_response(['data' => $pdo->query($sql)->fetchAll()]); } catch (Throwable $e) { json_response(['data' => []]); }
    }
}