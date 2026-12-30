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
        ChatbotController::message($systemPdo, $websitePdo);
    }

    public static function chatbotContext(?PDO $systemPdo, ?PDO $websitePdo): string {
        $sections = [];
        if ($systemPdo) {
            try {
                $rows = $systemPdo->query("SELECT category,question,answer FROM ai_knowledge_base WHERE is_active=1 ORDER BY sort_order ASC,id ASC LIMIT 80")->fetchAll();
                foreach ($rows as $row) {
                    if (in_array(strtolower((string)($row['category'] ?? '')), ['contact','giving'], true)) continue;
                    $sections[] = 'Verified FAQ [' . (string)($row['category'] ?? 'Ministry') . ']: '
                        . (string)$row['question'] . ' — ' . app_mb_substr((string)$row['answer'], 0, 900);
                }
            } catch (Throwable $e) {
                app_log('chatbot_faq_context_unavailable', ['error'=>$e->getMessage()]);
            }
        }
        $contact = self::chatbotContactDetails($websitePdo);
        $sections[] = 'Current official contact from the public website settings: ' . $contact['contact'];
        $sections[] = 'Current giving guidance: ' . $contact['giving'];
        if ($websitePdo) {
            try {
                $rows = $websitePdo->query("SELECT title,start_date,location,description FROM events WHERE is_published=1 AND (start_date IS NULL OR start_date>=CURDATE()) ORDER BY start_date IS NULL,start_date ASC,id DESC LIMIT 8")->fetchAll();
                foreach ($rows as $row) {
                    $sections[] = 'Published event: ' . (string)$row['title'] . '; date: '
                        . (string)($row['start_date'] ?? 'not listed') . '; location: '
                        . (string)($row['location'] ?? 'not listed') . '; details: '
                        . app_mb_substr((string)($row['description'] ?? ''), 0, 500);
                }
            } catch (Throwable $e) {
                app_log('chatbot_event_context_unavailable', ['error'=>$e->getMessage()]);
            }
            try {
                $rows = $websitePdo->query("SELECT title,scripture_reference,content FROM daily_words WHERE status='published' ORDER BY published_at DESC,id DESC LIMIT 5")->fetchAll();
                foreach ($rows as $row) {
                    $sections[] = 'Published Daily Word: ' . (string)$row['title'] . '; scripture: '
                        . (string)($row['scripture_reference'] ?? 'not listed') . '; summary: '
                        . app_mb_substr((string)$row['content'], 0, 500);
                }
            } catch (Throwable $e) {
                app_log('chatbot_daily_word_context_unavailable', ['error'=>$e->getMessage()]);
            }
            try {
                $rows = $websitePdo->query("SELECT name,location,leader_name,description,spiritual_significance FROM national_gates WHERE is_active=1 ORDER BY sort_order,id LIMIT 12")->fetchAll();
                foreach ($rows as $row) {
                    $sections[] = 'Active national gate: ' . (string)$row['name'] . '; location: '
                        . (string)($row['location'] ?? 'not listed') . '; leader: '
                        . (string)($row['leader_name'] ?? 'not listed') . '; details: '
                        . app_mb_substr((string)($row['description'] ?? $row['spiritual_significance'] ?? ''), 0, 400);
                }
            } catch (Throwable $e) {
                app_log('chatbot_national_gate_context_unavailable', ['error'=>$e->getMessage()]);
            }
            try {
                $rows = $websitePdo->query("SELECT name,country,location,leader_name,description,spiritual_significance FROM international_gates WHERE is_active=1 ORDER BY sort_order,id LIMIT 12")->fetchAll();
                foreach ($rows as $row) {
                    $sections[] = 'Active international gate: ' . (string)$row['name'] . '; country: '
                        . (string)($row['country'] ?? 'not listed') . '; location: '
                        . (string)($row['location'] ?? 'not listed') . '; leader: '
                        . (string)($row['leader_name'] ?? 'not listed') . '; details: '
                        . app_mb_substr((string)($row['description'] ?? $row['spiritual_significance'] ?? ''), 0, 350);
                }
            } catch (Throwable $e) {
                app_log('chatbot_international_gate_context_unavailable', ['error'=>$e->getMessage()]);
            }
            try {
                $rows = $websitePdo->query("SELECT name,title,bio FROM leadership_members WHERE is_published=1 ORDER BY sort_order,id LIMIT 20")->fetchAll();
                foreach ($rows as $row) {
                    $sections[] = 'Published leader: ' . (string)$row['name'] . '; title: '
                        . (string)($row['title'] ?? 'not listed') . '; bio: '
                        . app_mb_substr((string)($row['bio'] ?? ''), 0, 350);
                }
            } catch (Throwable $e) {
                app_log('chatbot_leadership_context_unavailable', ['error'=>$e->getMessage()]);
            }
            try {
                $rows = $websitePdo->query("SELECT title,location,gate,date_label,description FROM missions WHERE is_published=1 ORDER BY start_date DESC,id DESC LIMIT 12")->fetchAll();
                foreach ($rows as $row) {
                    $sections[] = 'Published mission: ' . (string)$row['title'] . '; gate: '
                        . (string)($row['gate'] ?? 'not listed') . '; location: '
                        . (string)($row['location'] ?? 'not listed') . '; date: '
                        . (string)($row['date_label'] ?? 'not listed') . '; details: '
                        . app_mb_substr((string)($row['description'] ?? ''),  0, 350);
                }
            } catch (Throwable $e) {
                app_log('chatbot_mission_context_unavailable', ['error'=>$e->getMessage()]);
            }
        }
        return app_mb_substr(implode("\n", $sections), 0, 12000);
    }

    private static function chatbotContactDetails(?PDO $websitePdo): array {
        $settings = public_settings($websitePdo);
        $email = trim((string)($settings['email'] ?? ''));
        $primary = trim((string)($settings['phone_primary'] ?? ''));
        $secondary = trim((string)($settings['phone_secondary'] ?? ''));
        $headquarters = trim((string)($settings['headquarters'] ?? ''));
        $address = trim((string)($settings['address'] ?? ''));
        $phones = implode(' / ', array_filter([$primary, $secondary]));
        $location = implode('; ', array_filter([$headquarters, $address]));
        $parts = array_filter([
            $email !== '' ? $email : null,
            $phones !== '' ? 'phone/WhatsApp ' . $phones : null,
            $location,
        ]);
        return [
            'contact' => $parts ? implode('; ', $parts) . '.' : 'Please use the Contact page for current ministry contact details.',
            'giving' => 'Please use the Partner/Give page for the latest confirmed giving options. For assistance, contact the ministry using the official details on the Contact page.',
        ];
    }

    public static function chatbotReply(?PDO $systemPdo, ?PDO $websitePdo, string $message): string {
        $q = app_mb_strtolower(trim($message));
        $tokens = array_values(array_filter(preg_split('/[^a-z0-9]+/i', $q), function($w){ return strlen(trim((string)$w))>=3; }));
        $containsAny = function(array $words) use ($q): bool { foreach($words as $w){ if(str_contains($q,$w)) return true; } return false; };

        $contactDetails = self::chatbotContactDetails($websitePdo);
        $contact = 'You can reach Altar at the Gates Ministries using the official details on the website: ' . $contactDetails['contact'];
        $giving = 'Thank you for your heart to partner with this mandate. ' . $contactDetails['giving'];

        // Greeting / human warmth
        if ($containsAny(['hello','hi','hey','greetings','shalom','peace','good morning','good afternoon','good evening'])) {
            return "Peace and welcome. I'm Ministry Assistant, the ministry assistant for Altar at the Gates Ministries Uganda. I can help you with ministry information, events, Daily Word, national/international gates, missions, prayer requests, partnership, and contact details. How may I assist you today?";
        }
        if ($containsAny(['thank','thanks','god bless'])) {
            return "You're most welcome. May the Lord bless you and strengthen you. If you need anything about the ministry, events, Daily Word, gates, or prayer support, I'm here to help.";
        }
        if ($containsAny(['pray for me','prayer request','pray with me','need prayer','intercede'])) {
            return "We would be honored to stand with you in prayer. Please submit your request on the Contact/Prayer Request page so the ministry prayer team can receive it properly. " . $contact;
        }
        if ($containsAny(['contact','phone','email','whatsapp','call','reach','location','address','where are you'])) return $contact;
        if ($containsAny(['give','donat','partner','support','offering','seed','pesapal'])) return $giving;

        // DB knowledge base best match
        if ($systemPdo) {
            try {
                $rows = $systemPdo->query("SELECT question,answer,keywords,category FROM ai_knowledge_base WHERE is_active=1 ORDER BY sort_order ASC, id ASC LIMIT 200")->fetchAll();
                $best = null; $bestScore = 0;
                foreach ($rows as $r) {
                    $hay = app_mb_strtolower(($r['question'] ?? '') . ' ' . ($r['keywords'] ?? '') . ' ' . ($r['category'] ?? '') . ' ' . ($r['answer'] ?? ''));
                    $score = 0;
                    foreach ($tokens as $word) { if (str_contains($hay, $word)) $score += (in_array($word,['altar','gates','ministry','founder','catherine','event','daily','give','partner','contact','mission','prayer']) ? 2 : 1); }
                    foreach (['altar at the gates','daily word','source of the nile','prayer request','south sudan','northern gate','southern gate','western gate','eastern gate'] as $phrase) { if (str_contains($q,$phrase) && str_contains($hay,str_replace(' ','', $phrase)) || (str_contains($q,$phrase) && str_contains($hay, explode(' ',$phrase)[0]))) $score += 2; }
                    if ($score > $bestScore) { $bestScore = $score; $best = $r; }
                }
                if ($best && $bestScore >= 2) return (string)$best['answer'];
            } catch (Throwable $e) {}
        }

        if ($containsAny(['founder','catherine','atiang','vision bearer','who started','who leads'])) {
            return "Altar at the Gates Ministries Uganda was founded by Evangelist Catherine Miriam Atiang Tagoboleka (Vision Bearer/Executive Director). In 2015 she received a divine instruction to deal with spiritual gates and evil altars; the ministry was founded in 2016 and officially launched in 2017 at the Source of the River Nile in Jinja, Uganda.";
        }
        if ($containsAny(['about','what is altar','who are you','ministry do','mandate','vision','mission'])) {
            return "Altar at the Gates Ministries Uganda is a prophetic intercessory ministry mandated to restore godly altars, redeem territorial gates, and raise intercessors for national and global transformation. It was founded in 2016 and officially launched in 2017 at the Source of the River Nile, Jinja, Uganda.";
        }
        if ($containsAny(['event','conference','gathering','calendar','upcoming'])) {
            if ($websitePdo) {
                try { $row = $websitePdo->query("SELECT title,start_date,location FROM events WHERE is_published=1 ORDER BY COALESCE(start_date,'9999-12-31') ASC LIMIT 1")->fetch(); if ($row) return "The next listed event is: {$row['title']}" . ($row['start_date'] ? " ({$row['start_date']})" : "") . ($row['location'] ? " at {$row['location']}" : "") . ". For full details and updates, please visit the Events page."; } catch(Throwable $e){}
            }
            return "You can find upcoming conferences and gatherings on the Events page. Ministry administrators publish confirmed dates and registration details there.";
        }
        if ($containsAny(['daily','devotional','scripture','word','verse'])) {
            if ($websitePdo) {
                try { $row = $websitePdo->query("SELECT title,scripture_reference FROM daily_words WHERE status='published' ORDER BY published_at DESC, id DESC LIMIT 1")->fetch(); if ($row) return "The latest Daily Word is \"{$row['title']}\" ({$row['scripture_reference']}). You can read the full devotional, scripture, and prayer points on the Daily Word page."; } catch(Throwable $e){}
            }
            return "You can read the latest published devotional on the Daily Word page, including scripture, teaching, and prayer points.";
        }
        if ($containsAny(['gate','nile','equator','rwenzori','agoro','jordan','northern','southern','eastern','western','south sudan','kenya','tanzania','ethiopia','congo'])) {
            return "The ministry serves at strategic spiritual gates. Uganda's four major national gates are Eastern (Source of the River Nile, Jinja), Southern (Equator Zero Point, Kayabwe), Western (Rwenzori Mountains), and Northern (Agoro Hills, Lamwo). International gates include South Sudan (Nile Gate), Tanzania (Dar es Salaam), Kenya (Malindi), Ethiopia (Asosa), and DR Congo. You can explore details on the National and International Gates pages.";
        }
        if ($containsAny(['mission','outreach','assignment','territorial'])) {
            return "The ministry carries territorial prayer missions and altar assignments across Uganda and the nations. You can view mission locations, highlights, and details on the Missions page.";
        }
        if ($containsAny(['service','program','prayer time','meeting','fellowship'])) {
            return "For service times, prayer gatherings, and ministry programs, please check the Events page or contact the ministry directly for the latest confirmed schedule. " . $contact;
        }

        // graceful human fallback
        return "Thank you for your message. I can help with clear information about Altar at the Gates Ministries Uganda - including who we are, our founder, national/international gates, missions, events, Daily Word, partnership/giving, and how to contact the team. " . $contact;
    }

    public static function dailyWordComments(?PDO $pdo, int $id): void {
        if (!$pdo) { json_response(['comments'=>[]]); return; }
        try {
            $stmt = $pdo->prepare("SELECT id,name,comment,created_at,user_id FROM daily_word_comments WHERE daily_word_id=? AND status='approved' ORDER BY created_at DESC LIMIT 100");
            $stmt->execute([$id]);
            json_response(['comments'=>$stmt->fetchAll()]);
        } catch(Throwable $e) { json_response(['comments'=>[]]); }
    }
    public static function addDailyWordComment(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        if (!$websitePdo) json_response(['message'=>'Database not configured'], 500);
        $d = get_json_body();
        $comment = trim(sanitize_string($d['comment'] ?? ''));
        if ($comment === '') json_response(['message'=>'Comment is required'], 422);
        $user = current_user($systemPdo);
        $name = sanitize_string($d['name'] ?? ($user['name'] ?? 'Guest'));
        $email = strtolower(sanitize_string($d['email'] ?? ($user['email'] ?? '')));
        $uid = $user['id'] ?? null;
        $now = now_sql();
        $stmt = $websitePdo->prepare("INSERT INTO daily_word_comments (daily_word_id,user_id,name,email,comment,status,created_at,updated_at) VALUES (?,?,?,?,?,'approved',?,?)");
        $stmt->execute([$id,$uid,$name,$email,$comment,$now,$now]);
        json_response(['ok'=>true,'message'=>'Comment posted.']);
    }
    public static function reactDailyWord(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        if (!$websitePdo) json_response(['message'=>'Database not configured'], 500);
        $d = get_json_body();
        $reaction = trim((string)($d['reaction'] ?? 'amen'));
        $reaction = preg_replace('/[^\p{L}\p{N}\p{M}\s\-_]/u', '', $reaction);
        if ($reaction === '') $reaction = 'amen';
        $reaction = app_mb_substr($reaction, 0, 24);
        $session = sanitize_string($d['session_key'] ?? '');
        $user = null;
        try { $user = current_user($systemPdo); } catch (Throwable $e) {}
        $uid = $user['id'] ?? null;
        $now = now_sql();
        try {
            $websitePdo->prepare("INSERT INTO daily_word_reactions (daily_word_id,user_id,reaction_type,session_key,created_at) VALUES (?,?,?,?,?)")
                ->execute([$id, $uid, $reaction, $session ?: null, $now]);
            json_response(['ok'=>true,'toggled'=>'on']);
            return;
        } catch (Throwable $e) {
            try {
                if ($uid) { $del=$websitePdo->prepare("DELETE FROM daily_word_reactions WHERE daily_word_id=? AND user_id=? AND reaction_type=?"); $del->execute([$id,$uid,$reaction]); }
                else { $del=$websitePdo->prepare("DELETE FROM daily_word_reactions WHERE daily_word_id=? AND session_key=? AND reaction_type=? AND user_id IS NULL"); $del->execute([$id,$session,$reaction]); }
                json_response(['ok'=>true,'toggled'=>'off']);
                return;
            } catch (Throwable $e2) {}
        }
        json_response(['ok'=>true]);
    }
    public static function dailyWordReactions(?PDO $pdo, int $id): void {
        if (!$pdo) { json_response(['reactions'=>[], 'total'=>0]); return; }
        try {
            $stmt = $pdo->prepare("SELECT reaction_type, COUNT(*) as count FROM daily_word_reactions WHERE daily_word_id=? GROUP BY reaction_type ORDER BY count DESC LIMIT 20");
            $stmt->execute([$id]);
            $rows = $stmt->fetchAll();
            $total = 0; foreach($rows as $r) $total += (int)$r['count'];
            json_response(['reactions'=>$rows,'total'=>$total]);
        } catch (Throwable $e) { json_response(['reactions'=>[], 'total'=>0]); }
    }
    public static function markDailyWordRead(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        if (!$websitePdo) { json_response(['ok'=>true]); return; }
        $d = get_json_body();
        $session = sanitize_string($d['session_key'] ?? '');
        $user = null;
        try { $user = current_user($systemPdo); } catch (Throwable $e) {}
        $uid = $user['id'] ?? null;
        try {
            $websitePdo->prepare("INSERT IGNORE INTO daily_word_reads (daily_word_id,user_id,session_key,read_at) VALUES (?,?,?,?)")
                ->execute([$id, $uid, $session ?: bin2hex(random_bytes(6)), now_sql()]);
        } catch (Throwable $e) {}
        json_response(['ok'=>true]);
    }
    public static function eventComments(?PDO $pdo, int $id): void {
        if (!$pdo) { json_response(['comments'=>[]]); return; }
        try { $stmt=$pdo->prepare("SELECT id,name,comment,created_at FROM event_comments WHERE event_id=? AND status='approved' ORDER BY created_at DESC LIMIT 100"); $stmt->execute([$id]); json_response(['comments'=>$stmt->fetchAll()]); }
        catch(Throwable $e){ json_response(['comments'=>[]]); }
    }
    public static function addEventComment(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        if (!$websitePdo) json_response(['message'=>'Database not configured'], 500);
        $d = get_json_body(); $comment = trim(sanitize_string($d['comment'] ?? ''));
        if ($comment==='') json_response(['message'=>'Comment is required'],422);
        $user = current_user($systemPdo);
        $name = sanitize_string($d['name'] ?? ($user['name'] ?? 'Guest'));
        $uid = $user['id'] ?? null; $now = now_sql();
        $websitePdo->prepare("INSERT INTO event_comments (event_id,user_id,name,comment,status,created_at,updated_at) VALUES (?,?,?,?, 'approved',?,?)")->execute([$id,$uid,$name,$comment,$now,$now]);
        json_response(['ok'=>true,'message'=>'Comment posted.']);
    }

    public static function adminOverview(?PDO $systemPdo, ?PDO $websitePdo): void {
        $user = require_auth($systemPdo);
        require_role($user, ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']);
        $roles = $user['roles'] ?? [];
        $executive = (bool)array_intersect($roles, ['super_admin','founder','executive_director','ministry_admin']);
        $board = (bool)array_intersect($roles, ['board_member','board_chair','committee_chair','assistant_chair']);
        $finance = (bool)array_intersect($roles, ['finance_officer','accountant']);
        $communications = (bool)array_intersect($roles, ['communications_officer','prayer_coordinator']);
        $canFinanceSummary = $executive || $board || $finance;
        $canFinanceRecords = $executive || $finance;
        $canCommunicationsSummary = $executive || $board || $communications;
        $canCommunicationsRecords = $executive || $communications;
        $canEvents = $executive || $board || in_array('events_manager',$roles,true) || in_array('content_editor',$roles,true);
        $canDailyWords = $executive || $board || in_array('daily_word_editor',$roles,true) || in_array('content_editor',$roles,true);
        $canMissions = $executive || $board || in_array('missions_manager',$roles,true);
        $canTestimonies = $executive || $board || in_array('content_editor',$roles,true) || in_array('communications_officer',$roles,true);
        $counts = [
            'users'=>null,'members'=>null,'events'=>null,'daily_words'=>null,'donations_total'=>null,
            'messages'=>null,'prayer_requests'=>null,'missions'=>null,'testimonies'=>null,'notifications_unread'=>null,
        ];
        if ($systemPdo) {
            if ($executive) {
                try { $counts['users']=(int)$systemPdo->query('SELECT COUNT(*) FROM users')->fetchColumn(); $counts['members']=$counts['users']; }
                catch(Throwable $e) { app_log('admin_dashboard_user_count_failed',['error'=>get_class($e)]); }
            }
            if ($canCommunicationsSummary) {
                try { $counts['messages']=(int)$systemPdo->query('SELECT COUNT(*) FROM contact_inquiries')->fetchColumn(); }
                catch(Throwable $e) { app_log('admin_dashboard_message_count_failed',['error'=>get_class($e)]); }
                try { $counts['prayer_requests']=(int)$systemPdo->query('SELECT COUNT(*) FROM prayer_requests')->fetchColumn(); }
                catch(Throwable $e) { app_log('admin_dashboard_prayer_count_failed',['error'=>get_class($e)]); }
            }
            if ($canFinanceSummary) {
                try { $counts['donations_total']=(float)$systemPdo->query("SELECT COALESCE(SUM(amount),0) FROM donations WHERE status='completed'")->fetchColumn(); }
                catch(Throwable $e) { app_log('admin_dashboard_donation_count_failed',['error'=>get_class($e)]); }
            }
            try {
                $unread=$systemPdo->prepare("SELECT COUNT(*) FROM notifications n LEFT JOIN notification_reads nr ON nr.notification_id=n.id AND nr.user_id=? WHERE (n.user_id=? OR n.role_name IN (SELECT r.name FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=?)) AND nr.id IS NULL AND (n.user_id IS NULL OR n.is_read=0)");
                $unread->execute([(int)$user['id'],(int)$user['id'],(int)$user['id']]);
                $counts['notifications_unread']=(int)$unread->fetchColumn();
            } catch(Throwable $e) { app_log('admin_dashboard_notifications_count_failed',['error'=>get_class($e)]); }
        }
        if ($websitePdo) {
            foreach ([['events','events',$canEvents],['daily_words','daily_words',$canDailyWords],['missions','missions',$canMissions],['testimonies','testimonies',$canTestimonies]] as [$key,$table,$allowed]) {
                if (!$allowed) continue;
                try { $counts[$key]=(int)$websitePdo->query("SELECT COUNT(*) FROM {$table}")->fetchColumn(); }
                catch(Throwable $e) { app_log('admin_dashboard_content_count_failed',['section'=>$key,'error'=>get_class($e)]); }
            }
        }

        $periods=[];
        $monthStart=(new DateTimeImmutable('first day of this month'))->setTime(0,0);
        for($offset=5;$offset>=0;$offset--) {
            $period=$monthStart->modify('-'.$offset.' months');
            $periods[$period->format('Y-m')]=['month'=>$period->format('M'),'events'=>null,'daily_words'=>null,'messages'=>null];
        }
        $eventsByMonth=$canEvents&&$websitePdo?self::monthlyCounts($websitePdo,'events'):null;
        $wordsByMonth=$canDailyWords&&$websitePdo?self::monthlyCounts($websitePdo,'daily_words'):null;
        $messagesByMonth=$canCommunicationsSummary&&$systemPdo?self::monthlyCounts($systemPdo,'contact_inquiries'):null;
        foreach($periods as $key=>&$period) {
            foreach([['events',$eventsByMonth],['daily_words',$wordsByMonth],['messages',$messagesByMonth]] as [$metric,$data]) {
                if(is_array($data)) $period[$metric]=(int)($data[$key]??0);
            }
        }
        unset($period);
        $recentMessages=null; $recentDonations=null;
        if($systemPdo&&$canCommunicationsRecords) {
            try { $recentMessages=$systemPdo->query('SELECT id,name,email,subject,category,status,created_at FROM contact_inquiries ORDER BY id DESC LIMIT 6')->fetchAll(); }
            catch(Throwable $e) { app_log('admin_dashboard_recent_messages_failed',['error'=>get_class($e)]); }
        }
        if($systemPdo&&$canFinanceRecords) {
            try { $recentDonations=$systemPdo->query('SELECT id,donor_name,amount,currency,status,created_at FROM donations ORDER BY id DESC LIMIT 6')->fetchAll(); }
            catch(Throwable $e) { app_log('admin_dashboard_recent_donations_failed',['error'=>get_class($e)]); }
        }
        json_response(['counts'=>$counts,'activity_by_month'=>array_values($periods),'recent_messages'=>$recentMessages,'recent_donations'=>$recentDonations,'user'=>$user]);
    }

    private static function monthlyCounts(PDO $pdo,string $table): ?array {
        $allowed=['events','daily_words','contact_inquiries'];
        if(!in_array($table,$allowed,true)) return null;
        try {
            $start=(new DateTimeImmutable('first day of this month'))->modify('-5 months')->format('Y-m-d 00:00:00');
            $stmt=$pdo->prepare("SELECT DATE_FORMAT(created_at,'%Y-%m') AS period,COUNT(*) AS total FROM `$table` WHERE created_at>=? GROUP BY period");
            $stmt->execute([$start]);
            $map=[];
            foreach($stmt->fetchAll() as $row) $map[(string)$row['period']]=(int)$row['total'];
            return $map;
        } catch(Throwable $e) {
            app_log('admin_dashboard_monthly_trend_failed',['table'=>$table,'error'=>get_class($e)]);
            return null;
        }
    }

    public static function adminMessages(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','assistant_chair','communications_officer','prayer_coordinator']);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try { json_response(['data'=>$pdo->query("SELECT * FROM contact_inquiries ORDER BY id DESC LIMIT 300")->fetchAll()]); } catch(Throwable $e) { json_response(['data'=>[]]); }
    }
    public static function adminPrayerRequests(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','assistant_chair','communications_officer','prayer_coordinator']);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try { json_response(['data'=>$pdo->query("SELECT * FROM prayer_requests ORDER BY id DESC LIMIT 300")->fetchAll()]); } catch(Throwable $e) { json_response(['data'=>[]]); }
    }
    public static function adminUpdateMessage(?PDO $pdo, int $messageId): void {
        $user = require_auth($pdo);
        require_role($user, ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','assistant_chair','communications_officer','prayer_coordinator']);
        if (!$pdo) json_response(['message'=>'Database not configured'],500);
        $d = get_json_body();
        $status = sanitize_string($d['status'] ?? '');
        if (!in_array($status,['new','in_progress','responded','closed'],true)) json_response(['message'=>'Invalid message status.'],422);
        try {
            $stmt=$pdo->prepare("UPDATE contact_inquiries SET status=?,updated_at=? WHERE id=?");
            $stmt->execute([$status,now_sql(),$messageId]);
            if ($stmt->rowCount()===0) {
                $exists=$pdo->prepare('SELECT id FROM contact_inquiries WHERE id=?');
                $exists->execute([$messageId]);
                if (!$exists->fetch()) json_response(['message'=>'Message not found.'],404);
            }
            audit_log($pdo,(int)$user['id'],'contact_message_updated','contact_inquiry',(string)$messageId,['status'=>$status]);
            json_response(['ok'=>true,'message'=>'Contact message status updated.']);
        } catch(Throwable $e) {
            app_log('contact_message_update_failed',['error'=>get_class($e)]);
            json_response(['message'=>'Unable to update the message.'],503);
        }
    }
    public static function adminUpdatePrayerRequest(?PDO $pdo, int $requestId): void {
        $user = require_auth($pdo);
        require_role($user, ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','assistant_chair','communications_officer','prayer_coordinator']);
        if (!$pdo) json_response(['message'=>'Database not configured'],500);
        $d = get_json_body();
        $status = sanitize_string($d['status'] ?? '');
        if (!in_array($status,['new','praying','responded','closed'],true)) json_response(['message'=>'Invalid prayer request status.'],422);
        try {
            $stmt=$pdo->prepare("UPDATE prayer_requests SET status=?,updated_at=? WHERE id=?");
            $stmt->execute([$status,now_sql(),$requestId]);
            if ($stmt->rowCount()===0) {
                $exists=$pdo->prepare('SELECT id FROM prayer_requests WHERE id=?');
                $exists->execute([$requestId]);
                if (!$exists->fetch()) json_response(['message'=>'Prayer request not found.'],404);
            }
            audit_log($pdo,(int)$user['id'],'prayer_request_updated','prayer_request',(string)$requestId,['status'=>$status]);
            json_response(['ok'=>true,'message'=>'Prayer request status updated.']);
        } catch(Throwable $e) {
            app_log('prayer_request_update_failed',['error'=>get_class($e)]);
            json_response(['message'=>'Unable to update the prayer request.'],503);
        }
    }
    public static function adminUsers(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','assistant_chair']);
        if (!$pdo) { json_response(['data'=>[]]); return; }
        try {
            $rows = $pdo->query("SELECT id,name,email,phone,country,status,created_at,last_login_at FROM users ORDER BY id DESC LIMIT 300")->fetchAll();
            foreach ($rows as &$r) {
                $st = $pdo->prepare("SELECT r.name FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=?");
                $st->execute([$r['id']]); $r['roles'] = array_map(function($x){ return $x['name']; }, $st->fetchAll());
            }
            json_response(['data'=>$rows]);
        } catch(Throwable $e) { json_response(['data'=>[]]); }
    }

    public static function adminCreateDailyWord(?PDO $pdo, ?PDO $systemPdo = null): void {
        $user = require_auth($systemPdo ?: $pdo); require_role($user, ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']);
        $d = get_json_body(); require_fields($d, ['title','scripture_reference','content']);
        if (!$pdo) { json_response(['message'=>'Database not configured'],500); return; }
        $title = sanitize_string($d['title']);
        $reference = sanitize_string($d['scripture_reference']);
        $content = trim((string)$d['content']);
        if ($title === '' || app_mb_strlen($title) > 255 || $reference === '' || app_mb_strlen($reference) > 255 || $content === '') {
            json_response(['message'=>'Enter a title, scripture reference and devotional content.'],422);
        }
        $status = sanitize_string($d['status'] ?? 'published');
        if (!in_array($status, ['draft','review','published','archived'], true)) $status = 'published';
        $now = now_sql();
        $publishedAt = !empty($d['published_at']) ? date('Y-m-d H:i:s', strtotime((string)$d['published_at']) ?: time()) : $now;
        $stmt = $pdo->prepare("INSERT INTO daily_words (title,scripture_reference,scripture_text,content,author,featured_image_url,audio_url,video_url,prayer_points,status,is_featured,published_at,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([
            $title, $reference, trim((string)($d['scripture_text'] ?? '')), $content, sanitize_string($d['author'] ?? $user['name']),
            trim((string)($d['featured_image_url'] ?? '')) ?: null, trim((string)($d['audio_url'] ?? '')) ?: null, trim((string)($d['video_url'] ?? '')) ?: null,
            trim((string)($d['prayer_points'] ?? '')), $status, !empty($d['is_featured'])?1:0, $publishedAt, $user['id'], $now, $now,
        ]);
        $id = (int)$pdo->lastInsertId();
        if ($systemPdo) { if ($status === 'published') { self::notifyRoles($systemPdo, ['member','super_admin','ministry_admin','communications_officer'], 'daily_word', 'Daily Word published', $title, '/daily-word'); } audit_log($systemPdo, (int)$user['id'], 'daily_word_created', 'daily_word', $id, ['status'=>$status]); }
        json_response(['ok'=>true,'id'=>$id]);
    }
    public static function adminCreateEvent(?PDO $pdo, ?PDO $systemPdo = null): void {
        $user = require_auth($systemPdo ?: $pdo);         require_role($user, ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']);
        $d = get_json_body(); require_fields($d, ['title','start_date']);
        if (!$pdo) { json_response(['message'=>'Database not configured'],500); return; }
        $slug = sanitize_string($d['slug'] ?? '') ?: slugify((string)$d['title']);
        $now = now_sql();
        $stmt = $pdo->prepare("INSERT INTO events (title,slug,description,location,start_date,end_date,start_time,end_time,is_published,registration_enabled,is_featured,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([sanitize_string($d['title']), $slug, trim((string)($d['description'] ?? '')), sanitize_string($d['location'] ?? ''), $d['start_date'], ($d['end_date'] ?? null) ?: null, ($d['start_time'] ?? null) ?: null, ($d['end_time'] ?? null) ?: null, !empty($d['is_published'])?1:0, !empty($d['registration_enabled'])?1:0, !empty($d['is_featured'])?1:0, $user['id'], $now, $now]);
        $id = (int)$pdo->lastInsertId();
        if ($systemPdo) { self::notifyRoles($systemPdo, ['member','super_admin','ministry_admin','communications_officer','events_manager'], 'event', 'Event published', sanitize_string($d['title']), '/events'); audit_log($systemPdo, (int)$user['id'], 'event_created', 'event', $id); }
        json_response(['ok'=>true,'id'=>$id]);
    }
    public static function adminEvents(?PDO $websitePdo, ?PDO $systemPdo): void {
        $user = require_auth($systemPdo);
        require_role($user, ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']);
        if (!$websitePdo) json_response(['message'=>'Event storage is unavailable.'],503);
        try {
            $rows = $websitePdo->query('SELECT * FROM events ORDER BY COALESCE(start_date,"9999-12-31") ASC,id DESC LIMIT 300')->fetchAll();
            json_response(['data'=>$rows]);
        } catch (Throwable $e) {
            app_log('admin_events_read_failed',['error'=>get_class($e)]);
            json_response(['message'=>'Unable to load events.'],503);
        }
    }

    public static function adminUpdateEvent(?PDO $websitePdo, ?PDO $systemPdo, int $eventId): void {
        $user = require_auth($systemPdo);
        require_role($user, ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']);
        if (!$websitePdo) json_response(['message'=>'Event storage is unavailable.'],503);
        if ($eventId < 1) json_response(['message'=>'Invalid event.'],422);
        $data = get_json_body();
        $title = trim((string)($data['title'] ?? ''));
        $slug = trim((string)($data['slug'] ?? ''));
        $description = trim((string)($data['description'] ?? ''));
        $location = trim((string)($data['location'] ?? ''));
        $startDate = trim((string)($data['start_date'] ?? ''));
        $endDate = trim((string)($data['end_date'] ?? ''));
        $startTime = trim((string)($data['start_time'] ?? ''));
        $endTime = trim((string)($data['end_time'] ?? ''));
        $bannerUrl = trim((string)($data['banner_url'] ?? ''));
        $currency = strtoupper(trim((string)($data['currency'] ?? 'UGX')));
        $price = $data['price'] ?? null;
        $capacity = $data['capacity'] ?? null;
        if ($title === '' || app_mb_strlen($title)>255 || strlen($location)>255 || strlen($bannerUrl)>500
            || strlen($currency)>10 || ($description !== '' && app_mb_strlen($description)>50000)
            || !self::validEventDate($startDate) || ($endDate !== '' && (!self::validEventDate($endDate) || $endDate<$startDate))
            || ($startTime !== '' && !preg_match('/^\d{2}:\d{2}(:\d{2})?$/',$startTime))
            || ($endTime !== '' && !preg_match('/^\d{2}:\d{2}(:\d{2})?$/',$endTime))
            || ($price !== null && $price !== '' && (!is_numeric($price) || (float)$price<0))
            || ($capacity !== null && $capacity !== '' && (filter_var($capacity,FILTER_VALIDATE_INT)===false || (int)$capacity<0))) {
            json_response(['message'=>'Check the event title, description, dates, times, price, capacity, and image URL.'],422);
        }
        $slug = $slug !== '' ? slugify($slug) : slugify($title);
        if ($slug === '') json_response(['message'=>'Enter a valid event URL slug.'],422);
        try {
            $duplicate = $websitePdo->prepare('SELECT id FROM events WHERE slug=? AND id<>? LIMIT 1');
            $duplicate->execute([$slug,$eventId]);
            if ($duplicate->fetchColumn()) json_response(['message'=>'Another event already uses this URL slug.'],409);
            $update = $websitePdo->prepare(
                'UPDATE events SET title=?,slug=?,description=?,location=?,start_date=?,end_date=?,start_time=?,end_time=?,
                 banner_url=?,is_featured=?,is_published=?,registration_enabled=?,is_paid=?,price=?,currency=?,capacity=?,template_key=?,updated_at=?
                 WHERE id=?'
            );
            $update->execute([
                $title,$slug,$description,$location,$startDate,$endDate?:null,$startTime?:null,$endTime?:null,$bannerUrl?:null,
                self::boolInput($data['is_featured']??false),self::boolInput($data['is_published']??false),
                self::boolInput($data['registration_enabled']??false),self::boolInput($data['is_paid']??false),
                $price===''||$price===null?null:(float)$price,$currency?:'UGX',
                $capacity===''||$capacity===null?null:(int)$capacity,
                trim((string)($data['template_key']??''))?:null,now_sql(),$eventId,
            ]);
            if ($update->rowCount()===0) {
                $exists=$websitePdo->prepare('SELECT id FROM events WHERE id=?');
                $exists->execute([$eventId]);
                if (!$exists->fetchColumn()) json_response(['message'=>'Event not found.'],404);
            }
            if ($systemPdo) audit_log($systemPdo,(int)$user['id'],'event_updated','event',(string)$eventId);
            json_response(['ok'=>true,'id'=>$eventId]);
        } catch (Throwable $e) {
            app_log('admin_event_update_failed',['error'=>get_class($e)]);
            json_response(['message'=>'Unable to update this event.'],503);
        }
    }

    public static function adminDeactivateEvent(?PDO $websitePdo, ?PDO $systemPdo, int $eventId): void {
        $user = require_auth($systemPdo);
        require_role($user, ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']);
        if (!$websitePdo) json_response(['message'=>'Event storage is unavailable.'],503);
        if ($eventId<1) json_response(['message'=>'Invalid event.'],422);
        try {
            $stmt=$websitePdo->prepare('UPDATE events SET is_published=0,updated_at=? WHERE id=?');
            $stmt->execute([now_sql(),$eventId]);
            if ($stmt->rowCount()===0) {
                $exists=$websitePdo->prepare('SELECT id FROM events WHERE id=?');
                $exists->execute([$eventId]);
                if (!$exists->fetchColumn()) json_response(['message'=>'Event not found.'],404);
            }
            if ($systemPdo) audit_log($systemPdo,(int)$user['id'],'event_unpublished','event',(string)$eventId);
            json_response(['ok'=>true,'message'=>'Event unpublished. The event record and its history were preserved.']);
        } catch (Throwable $e) {
            app_log('admin_event_deactivate_failed',['error'=>get_class($e)]);
            json_response(['message'=>'Unable to unpublish this event.'],503);
        }
    }

    private static function validEventDate(string $date): bool {
        $parsed = DateTimeImmutable::createFromFormat('!Y-m-d',$date);
        return $parsed instanceof DateTimeImmutable && $parsed->format('Y-m-d')===$date;
    }

    private static function boolInput($value): int {
        return filter_var($value,FILTER_VALIDATE_BOOLEAN)?1:0;
    }
    public static function adminSaveSettings(?PDO $websitePdo, ?PDO $systemPdo = null): void {
        $user = require_auth($systemPdo ?: $websitePdo); require_role($user, ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','finance_officer']);
        $d = get_json_body(); $settings = $d['settings'] ?? $d;
        if (!is_array($settings)) { json_response(['message'=>'Invalid settings payload'],422); return; }
        if (!$websitePdo) { json_response(['ok'=>true,'message'=>'Saved (no DB configured).']); return; }
        $allowed = ['ministry_name','tagline','email','phone_primary','phone_secondary','address','headquarters','youtube_url','facebook_url','instagram_url','x_url','verse_ref','verse_text','giving_title','giving_instructions'];
        $urlKeys = ['youtube_url','facebook_url','instagram_url','x_url'];
        $clean = [];
        foreach ($settings as $k => $v) {
            if (!is_string($k) || !in_array($k, $allowed, true)) continue;
            if (!is_scalar($v) && $v !== null) continue;
            $value = trim((string)$v);
            $limit = in_array($k, ['tagline','verse_text','giving_instructions'], true) ? 2000 : 500;
            if (app_mb_strlen($value) > $limit) { json_response(['message'=>'One of the settings values is too long.'],422); return; }
            if ($k === 'email' && $value !== '' && !filter_var($value, FILTER_VALIDATE_EMAIL)) { json_response(['message'=>'Enter a valid contact email address.'],422); return; }
            if (in_array($k, $urlKeys, true) && $value !== '' && !preg_match('#^https?://#i', $value)) { json_response(['message'=>'Social links must start with http:// or https://.'],422); return; }
            $clean[$k] = $value;
        }
        if (!$clean) { json_response(['message'=>'No recognised settings were provided.'],422); return; }
        $stmt = $websitePdo->prepare("INSERT INTO ministry_settings (setting_key, setting_value, updated_at, created_at) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_at=VALUES(updated_at)");
        $now = now_sql();
        foreach ($clean as $k => $v) $stmt->execute([$k, $v, $now, $now]);
        if ($systemPdo) audit_log($systemPdo, (int)$user['id'], 'settings_updated', 'ministry_settings', null, ['keys'=>array_keys($clean)]);
        json_response(['ok'=>true,'settings'=>public_settings($websitePdo)]);
    }

    public static function notifications(?PDO $pdo): void {
        $user = require_auth($pdo);
        if (!$pdo) { json_response(['data'=>[], 'unread_count'=>0]); return; }
        try {
            $roles = $user['roles'] ?: ['member'];
            $placeholders = implode(',', array_fill(0, count($roles), '?'));
            $sql = "SELECT n.id,n.type,n.title,n.body,n.link,n.created_at,
" .
                "CASE WHEN nr.id IS NOT NULL OR (n.user_id IS NOT NULL AND n.is_read=1) THEN 1 ELSE 0 END AS is_read
" .
                "FROM notifications n LEFT JOIN notification_reads nr ON nr.notification_id=n.id AND nr.user_id=?
" .
                "WHERE n.user_id=? OR n.role_name IN ($placeholders) ORDER BY n.id DESC LIMIT 50";
            $stmt = $pdo->prepare($sql);
            $stmt->execute(array_merge([(int)$user['id'], (int)$user['id']], $roles));
            $rows = $stmt->fetchAll();
            $unread = 0;
            foreach ($rows as $row) if (empty($row['is_read'])) $unread++;
            json_response(['data'=>$rows, 'unread_count'=>$unread]);
        } catch(Throwable $e) {
            app_log('notifications_load_failed', ['error'=>$e->getMessage()]);
            json_response(['data'=>[], 'unread_count'=>0, 'message'=>'Notifications are temporarily unavailable.']);
        }
    }

    public static function markNotificationsRead(?PDO $pdo): void {
        $user = require_auth($pdo);
        if (!$pdo) json_response(['message'=>'Notifications are temporarily unavailable.'], 503);
        $d = get_json_body();
        $notificationId = isset($d['notification_id']) ? (int)$d['notification_id'] : 0;
        $roles = $user['roles'] ?: ['member'];
        $placeholders = implode(',', array_fill(0, count($roles), '?'));
        $where = "(n.user_id=? OR n.role_name IN ($placeholders))";
        $params = [(int)$user['id'], ...$roles];
        if ($notificationId > 0) { $where .= ' AND n.id=?'; $params[] = $notificationId; }
        try {
            $sql = "INSERT INTO notification_reads (notification_id,user_id,read_at) SELECT n.id,?,? FROM notifications n WHERE $where ON DUPLICATE KEY UPDATE read_at=VALUES(read_at)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([(int)$user['id'], now_sql(), ...$params]);
            json_response(['ok'=>true, 'message'=>'Notifications marked as read.']);
        } catch(Throwable $e) {
            app_log('notifications_mark_read_failed', ['error'=>$e->getMessage()]);
            json_response(['message'=>'Unable to update notifications. Apply the latest system database migration.'], 503);
        }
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
