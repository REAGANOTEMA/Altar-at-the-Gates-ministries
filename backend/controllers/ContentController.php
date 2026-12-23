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

    public static function leadership(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM leadership_members WHERE is_published=1 ORDER BY sort_order ASC, id ASC"); }
    public static function testimonies(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM testimonies WHERE status='approved' ORDER BY created_at DESC LIMIT 50"); }

    public static function contact(?PDO $pdo): void {
        $d = get_json_body();
        require_fields($d, ['name','email','message']);
        $email = strtolower(sanitize_string($d['email'] ?? ''));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { json_response(['message' => 'Invalid email'], 422); return; }
        if (!$pdo) { json_response(['ok'=>true,'message'=>'Message received. Please try again later for full delivery.']); return; }
        $now = now_sql();
        $stmt = $pdo->prepare("INSERT INTO contact_inquiries (name,email,phone,subject,category,message,consent,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([sanitize_string($d['name']), $email, sanitize_string($d['phone'] ?? ''), sanitize_string($d['subject'] ?? ''), sanitize_string($d['category'] ?? 'General inquiry'), trim((string)$d['message']), !empty($d['consent'])?1:0, 'new', $now, $now]);
        $id = (int)$pdo->lastInsertId();
        self::notifyRoles($pdo, ['super_admin','ministry_admin','communications_officer','founder','executive_director'], 'contact_message', 'New contact message', sanitize_string($d['name']) . ' sent a message: ' . sanitize_string($d['subject'] ?? 'General inquiry'), '/admin/messages');
        audit_log($pdo, null, 'contact_created', 'contact_inquiry', $id);
        json_response(['ok'=>true,'message'=>'Thank you. Your message has been received.']);
    }

    public static function prayerRequest(?PDO $pdo): void {
        $d = get_json_body();
        require_fields($d, ['name','request']);
        if (!$pdo) { json_response(['ok'=>true,'message'=>'Prayer request received.']); return; }
        $now = now_sql();
        $stmt = $pdo->prepare("INSERT INTO prayer_requests (name,email,phone,category,request_text,is_confidential,is_public_approved,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([sanitize_string($d['name']), strtolower(sanitize_string($d['email'] ?? '')), sanitize_string($d['phone'] ?? ''), sanitize_string($d['category'] ?? 'General'), trim((string)$d['request']), !empty($d['is_confidential'])?1:0, 0, 'new', $now, $now]);
        $id = (int)$pdo->lastInsertId();
        self::notifyRoles($pdo, ['super_admin','ministry_admin','prayer_coordinator','founder','executive_director'], 'prayer_request', 'New prayer request', sanitize_string($d['name']) . ' submitted a prayer request.', '/admin/messages');
        audit_log($pdo, null, 'prayer_request_created', 'prayer_request', $id);
        json_response(['ok'=>true,'message'=>'Prayer request submitted. Our team will stand with you in prayer.']);
    }

    public static function newsletter(?PDO $pdo): void {
        $d = get_json_body();
        $email = strtolower(sanitize_string($d['email'] ?? ''));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { json_response(['message' => 'Invalid email'], 422); return; }
        if (!$pdo) { json_response(['ok'=>true,'message'=>'Subscription received.']); return; }
        $now = now_sql();
        $stmt = $pdo->prepare("INSERT INTO newsletter_subscribers (email,name,status,source,created_at,updated_at) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE status='active', updated_at=VALUES(updated_at)");
        $stmt->execute([$email, sanitize_string($d['name'] ?? ''), 'active', 'website', $now, $now]);
        json_response(['ok'=>true,'message'=>'Thank you. You are subscribed for ministry updates.']);
    }

    public static function chatbot(?PDO $systemPdo, ?PDO $websitePdo): void {
        $d = get_json_body();
        $message = trim((string)($d['message'] ?? ''));
        if ($message === '') { json_response(['message'=>'Message is required'], 422); return; }
        $session = sanitize_string($d['session_key'] ?? '') ?: bin2hex(random_bytes(8));
        $reply = self::chatbotReply($systemPdo, $websitePdo, $message);
        if ($systemPdo) {
            try {
                $now = now_sql();
                $conv = null;
                $stmt = $systemPdo->prepare("SELECT id FROM ai_conversations WHERE session_key=? ORDER BY id DESC LIMIT 1");
                $stmt->execute([$session]); $conv = $stmt->fetch();
                if (!$conv) {
                    $systemPdo->prepare("INSERT INTO ai_conversations (session_key,created_at,updated_at) VALUES (?,?,?)")->execute([$session,$now,$now]);
                    $convId = (int)$systemPdo->lastInsertId();
                } else { $convId = (int)$conv['id']; $systemPdo->prepare("UPDATE ai_conversations SET updated_at=? WHERE id=?")->execute([$now,$convId]); }
                $ins = $systemPdo->prepare("INSERT INTO ai_messages (conversation_id,role,message,created_at) VALUES (?,?,?,?)");
                $ins->execute([$convId,'user',$message,$now]);
                $ins->execute([$convId,'assistant',$reply,$now]);
            } catch (Throwable $e) { /* do not break chat */ }
        }
        json_response(['ok'=>true,'reply'=>$reply,'session_key'=>$session]);
    }

    private static function chatbotReply(?PDO $systemPdo, ?PDO $websitePdo, string $message): string {
        $q = mb_strtolower($message);
        // DB knowledge base first
        if ($systemPdo) {
            try {
                $rows = $systemPdo->query("SELECT question,answer,keywords,category FROM ai_knowledge_base WHERE is_active=1 ORDER BY sort_order ASC, id ASC LIMIT 100")->fetchAll();
                $best = null; $bestScore = 0;
                foreach ($rows as $r) {
                    $hay = mb_strtolower(($r['question'] ?? '') . ' ' . ($r['keywords'] ?? '') . ' ' . ($r['category'] ?? ''));
                    $score = 0;
                    foreach (preg_split('/[^a-z0-9]+/i', $q) as $word) {
                        $word = trim($word);
                        if (strlen($word) < 3) continue;
                        if (str_contains($hay, $word)) $score++;
                    }
                    if ($score > $bestScore) { $bestScore = $score; $best = $r; }
                }
                if ($best && $bestScore >= 1) return (string)$best['answer'];
            } catch (Throwable $e) {}
        }
        // intent fallbacks using real content
        if (str_contains($q,'event') || str_contains($q,'conference')) {
            if ($websitePdo) {
                try { $row = $websitePdo->query("SELECT title,start_date,location FROM events WHERE is_published=1 ORDER BY COALESCE(start_date,'9999-12-31') ASC LIMIT 1")->fetch(); if ($row) return "Upcoming event: {$row['title']}" . ($row['start_date'] ? " on {$row['start_date']}" : "") . ($row['location'] ? " at {$row['location']}" : "") . ". Visit the Events page for full details."; } catch(Throwable $e){}
            }
            return "You can find upcoming gatherings on the Events page. Ministry administrators publish confirmed dates and registration details there.";
        }
        if (str_contains($q,'daily') || str_contains($q,'devotional') || str_contains($q,'scripture') || str_contains($q,'word')) {
            if ($websitePdo) {
                try { $row = $websitePdo->query("SELECT title,scripture_reference FROM daily_words WHERE status='published' ORDER BY published_at DESC, id DESC LIMIT 1")->fetch(); if ($row) return "Latest Daily Word: {$row['title']} ({$row['scripture_reference']}). You can read it on the Daily Word page."; } catch(Throwable $e){}
            }
            return "Visit the Daily Word page for the latest published devotional and prayer points.";
        }
        if (str_contains($q,'give') || str_contains($q,'donat') || str_contains($q,'partner') || str_contains($q,'support')) {
            return "Thank you for your heart to support the ministry. Please visit the Partner page. Online Pesapal payment is being configured and will be enabled after official setup. For assistance, contact altaratthegatesministries@gmail.com or +256 787 427 243.";
        }
        if (str_contains($q,'contact') || str_contains($q,'phone') || str_contains($q,'email') || str_contains($q,'whatsapp')) {
            return "You can reach Altar at the Gates Ministries at altaratthegatesministries@gmail.com or +256 787 427 243 / +256 752 205 423 (WhatsApp available). Headquarters: Source of the River Nile, Jinja, Uganda.";
        }
        if (str_contains($q,'founder') || str_contains($q,'catherine') || str_contains($q,'vision')) {
            return "The ministry was founded by Evangelist Catherine Miriam Atiang Tagoboleka, Vision Bearer and Executive Director. The mandate was received in 2015 and the ministry launched in 2017 at the Source of the River Nile, Jinja.";
        }
        if (str_contains($q,'gate') || str_contains($q,'nile') || str_contains($q,'equator') || str_contains($q,'rwenzori') || str_contains($q,'agoro')) {
            return "Our four major national gates are Eastern (Source of the River Nile, Jinja), Southern (Equator Zero Point, Kayabwe), Western (Rwenzori Mountains), and Northern (Agoro Hills, Lamwo). You can explore each gate on the National Gates page.";
        }
        return "I can help with ministry information, events, Daily Word, gates, missions, prayer requests, partnership, and contact details. For personal assistance, please use the Contact page or call +256 787 427 243.";
    }

    public static function adminOverview(?PDO $systemPdo, ?PDO $websitePdo): void {
        $user = require_auth($systemPdo);
        require_role($user, ['super_admin','founder','executive_director','board_member','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']);
        $counts = ['users'=>0,'members'=>0,'events'=>0,'daily_words'=>0,'donations_total'=>0,'messages'=>0,'prayer_requests'=>0,'missions'=>0,'testimonies'=>0,'notifications_unread'=>0];
        if ($systemPdo) {
            foreach ([['users','users'],['messages','contact_inquiries'],['prayer_requests','prayer_requests']] as $pair) {
                try { $counts[$pair[0]] = (int)$systemPdo->query("SELECT COUNT(*) FROM {$pair[1]}")->fetchColumn(); } catch(Throwable $e) {}
            }
            $counts['members'] = $counts['users'];
            try { $counts['donations_total'] = (float)$systemPdo->query("SELECT COALESCE(SUM(amount),0) FROM donations WHERE status='completed'")->fetchColumn(); } catch(Throwable $e) {}
            try { $counts['notifications_unread'] = (int)$systemPdo->query("SELECT COUNT(*) FROM notifications WHERE is_read=0")->fetchColumn(); } catch(Throwable $e) {}
        }
        if ($websitePdo) {
            foreach ([['events','events'],['daily_words','daily_words'],['missions','missions'],['testimonies','testimonies']] as $pair) {
                try { $counts[$pair[0]] = (int)$websitePdo->query("SELECT COUNT(*) FROM {$pair[1]}")->fetchColumn(); } catch(Throwable $e) {}
            }
        }
        $recentMessages = []; $recentDonations = [];
        if ($systemPdo) {
            try { $recentMessages = $systemPdo->query("SELECT id,name,email,subject,category,status,created_at FROM contact_inquiries ORDER BY id DESC LIMIT 6")->fetchAll(); } catch(Throwable $e){}
            try { $recentDonations = $systemPdo->query("SELECT id,donor_name,amount,currency,status,created_at FROM donations ORDER BY id DESC LIMIT 6")->fetchAll(); } catch(Throwable $e){}
        }
        json_response(['counts'=>$counts,'recent_messages'=>$recentMessages,'recent_donations'=>$recentDonations,'user'=>$user]);
    }

    public static function adminMessages(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','communications_officer','prayer_coordinator']);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try { json_response(['data'=>$pdo->query("SELECT * FROM contact_inquiries ORDER BY id DESC LIMIT 300")->fetchAll()]); } catch(Throwable $e) { json_response(['data'=>[]]); }
    }
    public static function adminPrayerRequests(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','communications_officer','prayer_coordinator']);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try { json_response(['data'=>$pdo->query("SELECT * FROM prayer_requests ORDER BY id DESC LIMIT 300")->fetchAll()]); } catch(Throwable $e) { json_response(['data'=>[]]); }
    }
    public static function adminUsers(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin']);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try {
            $rows = $pdo->query("SELECT id,name,email,phone,country,status,created_at,last_login_at FROM users ORDER BY id DESC LIMIT 300")->fetchAll();
            foreach ($rows as &$r) {
                $st = $pdo->prepare("SELECT r.name FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=?");
                $st->execute([$r['id']]); $r['roles'] = array_map(fn($x)=>$x['name'], $st->fetchAll());
            }
            json_response(['data'=>$rows]);
        } catch(Throwable $e) { json_response(['data'=>[]]); }
    }

    public static function adminCreateDailyWord(?PDO $pdo, ?PDO $systemPdo = null): void {
        $user = require_auth($systemPdo ?: $pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','daily_word_editor','content_editor']);
        $d = get_json_body(); require_fields($d, ['title','scripture_reference','content']);
        if (!$pdo) { json_response(['message'=>'Database not configured'],500); return; }
        $stmt = $pdo->prepare("INSERT INTO daily_words (title,scripture_reference,scripture_text,content,author,prayer_points,status,is_featured,published_at,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $now = now_sql();
        $stmt->execute([sanitize_string($d['title']), sanitize_string($d['scripture_reference']), trim((string)($d['scripture_text'] ?? '')), trim((string)$d['content']), sanitize_string($d['author'] ?? $user['name']), trim((string)($d['prayer_points'] ?? '')), sanitize_string($d['status'] ?? 'published'), !empty($d['is_featured'])?1:0, $d['published_at'] ?? $now, $user['id'], $now, $now]);
        $id = (int)$pdo->lastInsertId();
        if ($systemPdo) { self::notifyRoles($systemPdo, ['super_admin','ministry_admin','communications_officer'], 'daily_word', 'Daily Word published', sanitize_string($d['title']), '/daily-word'); audit_log($systemPdo, (int)$user['id'], 'daily_word_created', 'daily_word', $id); }
        json_response(['ok'=>true,'id'=>$id]);
    }
    public static function adminCreateEvent(?PDO $pdo, ?PDO $systemPdo = null): void {
        $user = require_auth($systemPdo ?: $pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','events_manager','content_editor']);
        $d = get_json_body(); require_fields($d, ['title','start_date']);
        if (!$pdo) { json_response(['message'=>'Database not configured'],500); return; }
        $slug = sanitize_string($d['slug'] ?? '') ?: slugify((string)$d['title']);
        $now = now_sql();
        $stmt = $pdo->prepare("INSERT INTO events (title,slug,description,location,start_date,end_date,start_time,end_time,is_published,registration_enabled,is_featured,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([sanitize_string($d['title']), $slug, trim((string)($d['description'] ?? '')), sanitize_string($d['location'] ?? ''), $d['start_date'], ($d['end_date'] ?? null) ?: null, ($d['start_time'] ?? null) ?: null, ($d['end_time'] ?? null) ?: null, !empty($d['is_published'])?1:0, !empty($d['registration_enabled'])?1:0, !empty($d['is_featured'])?1:0, $user['id'], $now, $now]);
        $id = (int)$pdo->lastInsertId();
        if ($systemPdo) { self::notifyRoles($systemPdo, ['super_admin','ministry_admin','communications_officer','events_manager'], 'event', 'Event published', sanitize_string($d['title']), '/events'); audit_log($systemPdo, (int)$user['id'], 'event_created', 'event', $id); }
        json_response(['ok'=>true,'id'=>$id]);
    }
    public static function adminSaveSettings(?PDO $websitePdo, ?PDO $systemPdo = null): void {
        $user = require_auth($systemPdo ?: $websitePdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin']);
        $d = get_json_body(); $settings = $d['settings'] ?? $d;
        if (!is_array($settings)) { json_response(['message'=>'Invalid settings payload'],422); return; }
        if (!$websitePdo) { json_response(['ok'=>true,'message'=>'Saved (no DB configured).']); return; }
        $stmt = $websitePdo->prepare("INSERT INTO ministry_settings (setting_key, setting_value, updated_at, created_at) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_at=VALUES(updated_at)");
        $now = now_sql();
        foreach ($settings as $k=>$v) { if (is_string($k) && $k !== '') $stmt->execute([$k, is_scalar($v) ? (string)$v : json_encode($v), $now, $now]); }
        if ($systemPdo) audit_log($systemPdo, (int)$user['id'], 'settings_updated', 'ministry_settings', null, ['keys'=>array_keys($settings)]);
        json_response(['ok'=>true]);
    }

    public static function notifications(?PDO $pdo): void {
        $user = require_auth($pdo);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try {
            $stmt = $pdo->prepare("SELECT * FROM notifications WHERE user_id=? OR role_name IN (" . implode(',', array_fill(0,count($user['roles'] ?: ['member']), '?')) . ") ORDER BY id DESC LIMIT 50");
            $params = array_merge([(int)$user['id']], $user['roles'] ?: ['member']);
            $stmt->execute($params);
            json_response(['data'=>$stmt->fetchAll()]);
        } catch(Throwable $e) { json_response(['data'=>[]]); }
    }

    public static function memberOverview(?PDO $systemPdo, ?PDO $websitePdo): void {
        $user = require_auth($systemPdo);
        $upcoming = []; $latestWord = null;
        if ($websitePdo) {
            try { $upcoming = $websitePdo->query("SELECT id,title,slug,start_date,location FROM events WHERE is_published=1 ORDER BY COALESCE(start_date,'9999-12-31') ASC LIMIT 5")->fetchAll(); } catch(Throwable $e){}
            try { $latestWord = $websitePdo->query("SELECT id,title,scripture_reference,published_at FROM daily_words WHERE status='published' ORDER BY published_at DESC, id DESC LIMIT 1")->fetch() ?: null; } catch(Throwable $e){}
        }
        $notifications = [];
        if ($systemPdo) {
            try { $st=$systemPdo->prepare("SELECT id,title,body,created_at,is_read,link FROM notifications WHERE user_id=? OR role_name='member' ORDER BY id DESC LIMIT 8"); $st->execute([(int)$user['id']]); $notifications=$st->fetchAll(); } catch(Throwable $e){}
        }
        json_response(['user'=>$user,'upcoming_events'=>$upcoming,'latest_word'=>$latestWord,'notifications'=>$notifications]);
    }

    private static function notifyRoles(?PDO $pdo, array $roles, string $type, string $title, string $body, ?string $link = null): void {
        if (!$pdo) return;
        $now = now_sql();
        try {
            $stmt = $pdo->prepare("INSERT INTO notifications (role_name,type,title,body,link,is_read,created_at) VALUES (?,?,?,?,?,0,?)");
            foreach ($roles as $role) $stmt->execute([$role,$type,$title,$body,$link,$now]);
        } catch (Throwable $e) {}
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
