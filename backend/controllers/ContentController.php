<?php
declare(strict_types=1);

class ContentController {
    private const CONTENT_ROLES = ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor'];
    private const MESSAGE_ROLES = ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','assistant_chair','communications_officer','prayer_coordinator'];

    public static function heroSlides(?PDO $pdo): void {
        if (!$pdo) { json_response(['data' => []], 503); return; }
        try { json_response(['data' => $pdo->query("SELECT * FROM hero_slides WHERE is_active=1 ORDER BY sort_order ASC, id ASC")->fetchAll()]); }
        catch (Throwable $e) { app_log('hero_slides_read_failed', ['error' => get_class($e)]); json_response(['message' => 'Unable to load hero slides.'], 503); }
    }
    public static function dailyWords(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM daily_words WHERE status='published' AND (published_at IS NULL OR published_at <= NOW()) ORDER BY published_at DESC, id DESC LIMIT 50"); }
    public static function dailyWord(?PDO $pdo, int $id): void { self::byId($pdo, 'daily_words', $id, "status='published' AND (published_at IS NULL OR published_at <= NOW())"); }

    public static function events(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM events WHERE is_published=1 ORDER BY COALESCE(start_date,'9999-12-31') ASC, id DESC LIMIT 100"); }
    public static function event(?PDO $pdo, string $slugOrId): void { self::bySlugOrId($pdo, 'events', $slugOrId, 'is_published=1'); }

    public static function missions(?PDO $pdo): void { self::simpleList($pdo, "SELECT * FROM missions WHERE is_published=1 ORDER BY start_date DESC, id DESC LIMIT 100"); }
    public static function mission(?PDO $pdo, string $slugOrId): void { self::bySlugOrId($pdo, 'missions', $slugOrId, 'is_published=1'); }

    public static function nationalGates(?PDO $pdo): void { self::gates($pdo, 'national'); }
    public static function internationalGates(?PDO $pdo): void { self::gates($pdo, 'international'); }
    public static function nationalGate(?PDO $pdo, string $slug): void { self::gate($pdo, 'national', $slug); }
    public static function internationalGate(?PDO $pdo, string $slug): void { self::gate($pdo, 'international', $slug); }

    public static function gates(?PDO $pdo, string $type): void {
        if (!$pdo) { json_response(['message' => 'Gate information is temporarily unavailable.'], 503); return; }
        $table = $type === 'international' ? 'international_gates' : 'national_gates';
        try { json_response(['data' => $pdo->query("SELECT * FROM $table WHERE is_active=1 ORDER BY sort_order ASC, id ASC")->fetchAll()]); }
        catch (Throwable $e) { app_log('gates_read_failed', ['type' => $type, 'error' => get_class($e)]); json_response(['message' => 'Unable to load gates.'], 503); }
    }
    public static function gate(?PDO $pdo, string $type, string $slug): void {
        if (!$pdo) { json_response(['message' => 'Gate information is temporarily unavailable.'], 503); return; }
        $table = $type === 'international' ? 'international_gates' : 'national_gates';
        try {
            $stmt = $pdo->prepare("SELECT * FROM $table WHERE slug=? AND is_active=1 LIMIT 1"); $stmt->execute([$slug]);
            $row = $stmt->fetch(); if (!$row) { json_response(['message' => 'Not found'], 404); return; }
            json_response(['data' => $row]);
        } catch (Throwable $e) { app_log('gate_read_failed', ['type' => $type, 'error' => get_class($e)]); json_response(['message' => 'Unable to load this gate.'], 503); }
    }

    public static function leadership(?PDO $pdo): void {
        self::simpleList($pdo, "SELECT lm.* FROM leadership_members lm INNER JOIN (SELECT MIN(id) AS keep_id FROM leadership_members WHERE is_published=1 GROUP BY name, COALESCE(title,''), COALESCE(role_category,'')) dedupe ON dedupe.keep_id=lm.id ORDER BY lm.sort_order ASC, lm.id ASC");
    }
    public static function testimonies(?PDO $pdo): void { self::simpleList($pdo, "SELECT id,name,location,content,is_featured,status,created_at FROM testimonies WHERE status='approved' ORDER BY is_featured DESC, created_at DESC LIMIT 50"); }

    public static function submitTestimony(?PDO $websitePdo, ?PDO $systemPdo): void {
        if (!$websitePdo) { json_response(['message' => 'Testimony submission is temporarily unavailable. Please try again later.'], 503); return; }
        $d = get_json_body();
        $name = trim(sanitize_string($d['name'] ?? ''));
        $location = trim(sanitize_string($d['location'] ?? ''));
        $content = trim((string)($d['content'] ?? ''));
        $consent = !empty($d['consent']);
        $len = app_mb_strlen($content);
        if (app_mb_strlen($name) < 2 || app_mb_strlen($name) > 120 || app_mb_strlen($location) > 180 || $len < 20 || $len > 3000) {
            json_response(['message' => 'Enter your name, an optional location, and a testimony between 20 and 3000 characters.'], 422);
            return;
        }
        if (!$consent) { json_response(['message' => 'Please confirm that the ministry team may review and publish your testimony.'], 422); return; }
        try {
            $now = now_sql();
            $stmt = $websitePdo->prepare("INSERT INTO testimonies (name,location,content,is_featured,status,created_at,updated_at) VALUES (?,?,?,0,'pending',?,?)");
            $stmt->execute([$name, $location, $content, $now, $now]);
            $id = (int)$websitePdo->lastInsertId();
            if ($systemPdo) {
                self::notifyRoles($systemPdo, ['super_admin','ministry_admin','communications_officer','content_editor','founder','executive_director'], 'testimony', 'New testimony awaiting review', $name . ' submitted a testimony for moderation.', '/admin/website?section=testimonies');
                audit_log($systemPdo, null, 'testimony_submitted', 'testimony', (string)$id);
            }
            json_response(['ok' => true, 'id' => $id, 'message' => 'Thank you. Your testimony has been submitted and is pending review by the ministry team.'], 201);
        } catch (Throwable $e) {
            app_log('testimony_submit_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to submit your testimony right now. Please try again.'], 503);
        }
    }

    public static function contact(?PDO $pdo): void {
        $d = get_json_body();
        require_fields($d, ['name','email','message']);
        $name = trim(sanitize_string($d['name'] ?? ''));
        $email = strtolower(sanitize_string($d['email'] ?? ''));
        $phone = trim(sanitize_string($d['phone'] ?? ''));
        $subject = trim(sanitize_string($d['subject'] ?? ''));
        $category = trim(sanitize_string($d['category'] ?? 'General inquiry')) ?: 'General inquiry';
        $message = trim((string)($d['message'] ?? ''));
        $consent = !empty($d['consent']);
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 180) { json_response(['message' => 'Enter a valid email address.'], 422); return; }
        if (app_mb_strlen($name) < 2 || app_mb_strlen($name) > 180 || strlen($phone) > 60 || app_mb_strlen($subject) > 200 || app_mb_strlen($category) > 120 || app_mb_strlen($message) < 5 || app_mb_strlen($message) > 5000) {
            json_response(['message' => 'Check your name, phone, subject, category, and message (5 to 5000 characters).'], 422);
            return;
        }
        if (!$consent) { json_response(['message' => 'Please consent to the ministry contacting you about your message.'], 422); return; }
        if (!$pdo) { json_response(['message' => 'Message delivery is temporarily unavailable. Please try again later.'], 503); return; }
        try {
            $now = now_sql();
            $stmt = $pdo->prepare("INSERT INTO contact_inquiries (name,email,phone,subject,category,message,consent,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)");
            $stmt->execute([$name, $email, $phone, $subject, $category, $message, 1, 'new', $now, $now]);
            $id = (int)$pdo->lastInsertId();
            self::notifyRoles($pdo, ['super_admin','ministry_admin','communications_officer','founder','executive_director'], 'contact_message', 'New contact message', $name . ' sent a message: ' . ($subject ?: $category), '/admin/messages');
            audit_log($pdo, null, 'contact_created', 'contact_inquiry', (string)$id);
            json_response(['ok'=>true,'message'=>'Thank you. Your message has been received.'], 201);
        } catch (Throwable $e) {
            app_log('contact_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to send your message right now. Please try again.'], 503);
        }
    }

    public static function prayerRequest(?PDO $pdo): void {
        $d = get_json_body();
        require_fields($d, ['name','request']);
        $name = trim(sanitize_string($d['name'] ?? ''));
        $email = strtolower(trim(sanitize_string($d['email'] ?? '')));
        $phone = trim(sanitize_string($d['phone'] ?? ''));
        $category = trim(sanitize_string($d['category'] ?? 'General')) ?: 'General';
        $request = trim((string)($d['request'] ?? ''));
        if (app_mb_strlen($name) < 2 || app_mb_strlen($name) > 180 || strlen($phone) > 60 || app_mb_strlen($category) > 120 || app_mb_strlen($request) < 5 || app_mb_strlen($request) > 4000) {
            json_response(['message' => 'Enter your name and a prayer request between 5 and 4000 characters.'], 422);
            return;
        }
        if ($email !== '' && (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 180)) { json_response(['message' => 'Enter a valid email address or leave it blank.'], 422); return; }
        if (!$pdo) { json_response(['message' => 'Prayer request submission is temporarily unavailable. Please try again later.'], 503); return; }
        try {
            $now = now_sql();
            $stmt = $pdo->prepare("INSERT INTO prayer_requests (name,email,phone,category,request_text,is_confidential,is_public_approved,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)");
            $stmt->execute([$name, $email ?: null, $phone ?: null, $category, $request, !empty($d['is_confidential'])?1:0, 0, 'new', $now, $now]);
            $id = (int)$pdo->lastInsertId();
            self::notifyRoles($pdo, ['super_admin','ministry_admin','prayer_coordinator','founder','executive_director'], 'prayer_request', 'New prayer request', $name . ' submitted a prayer request.', '/admin/messages?tab=prayer');
            audit_log($pdo, null, 'prayer_request_created', 'prayer_request', (string)$id);
            json_response(['ok'=>true,'message'=>'Prayer request submitted. Our team will stand with you in prayer.'], 201);
        } catch (Throwable $e) {
            app_log('prayer_request_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to submit your prayer request right now. Please try again.'], 503);
        }
    }

    public static function newsletter(?PDO $pdo): void {
        $d = get_json_body();
        $email = strtolower(sanitize_string($d['email'] ?? ''));
        $name = trim(sanitize_string($d['name'] ?? ''));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 180) { json_response(['message' => 'Enter a valid email address.'], 422); return; }
        if (app_mb_strlen($name) > 180) { json_response(['message' => 'Name is too long.'], 422); return; }
        if (!$pdo) { json_response(['message' => 'Newsletter subscription is temporarily unavailable. Please try again later.'], 503); return; }
        try {
            $now = now_sql();
            $stmt = $pdo->prepare("INSERT INTO newsletter_subscribers (email,name,status,source,created_at,updated_at) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE status='active', updated_at=VALUES(updated_at)");
            $stmt->execute([$email, $name ?: null, 'active', 'website', $now, $now]);
            json_response(['ok'=>true,'message'=>'Thank you. You are subscribed for ministry updates.'], 201);
        } catch (Throwable $e) {
            app_log('newsletter_subscribe_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to complete your subscription right now. Please try again.'], 503);
        }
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
                $rows = $websitePdo->query("SELECT title,scripture_reference,content FROM daily_words WHERE status='published' AND (published_at IS NULL OR published_at <= NOW()) ORDER BY published_at DESC,id DESC LIMIT 5")->fetchAll();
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
                try { $row = $websitePdo->query("SELECT title,scripture_reference FROM daily_words WHERE status='published' AND (published_at IS NULL OR published_at <= NOW()) ORDER BY published_at DESC, id DESC LIMIT 1")->fetch(); if ($row) return "The latest Daily Word is \"{$row['title']}\" ({$row['scripture_reference']}). You can read the full devotional, scripture, and prayer points on the Daily Word page."; } catch(Throwable $e){}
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
        if (!$pdo) { json_response(['message' => 'Comments are temporarily unavailable.'], 503); return; }
        try {
            $stmt = $pdo->prepare("SELECT id,name,comment,created_at,user_id FROM daily_word_comments WHERE daily_word_id=? AND status='approved' ORDER BY created_at DESC LIMIT 100");
            $stmt->execute([$id]);
            json_response(['comments'=>$stmt->fetchAll()]);
        } catch(Throwable $e) { app_log('daily_word_comments_read_failed', ['error' => get_class($e)]); json_response(['message' => 'Unable to load comments.'], 503); }
    }
    public static function addDailyWordComment(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        if (!$websitePdo) { json_response(['message' => 'Comments are temporarily unavailable.'], 503); return; }
        $d = get_json_body();
        $comment = trim((string)($d['comment'] ?? ''));
        $user = current_user($systemPdo);
        $name = trim(sanitize_string($d['name'] ?? ($user['name'] ?? '')));
        $email = strtolower(trim(sanitize_string($d['email'] ?? ($user['email'] ?? ''))));
        if (app_mb_strlen($comment) < 1 || app_mb_strlen($comment) > 2000) { json_response(['message' => 'Comment must be between 1 and 2000 characters.'], 422); return; }
        if ($name === '') $name = 'Guest';
        if (app_mb_strlen($name) < 2 || app_mb_strlen($name) > 120) { json_response(['message' => 'Enter your name (2 to 120 characters).'], 422); return; }
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) { json_response(['message' => 'Enter a valid email address or leave it blank.'], 422); return; }
        try {
            $check = $websitePdo->prepare("SELECT id FROM daily_words WHERE id=? AND status='published' AND (published_at IS NULL OR published_at <= NOW()) LIMIT 1");
            $check->execute([$id]);
            if (!$check->fetchColumn()) { json_response(['message' => 'Daily word not found.'], 404); return; }
            $uid = $user['id'] ?? null;
            $now = now_sql();
            $stmt = $websitePdo->prepare("INSERT INTO daily_word_comments (daily_word_id,user_id,name,email,comment,status,created_at,updated_at) VALUES (?,?,?,?,?,'approved',?,?)");
            $stmt->execute([$id, $uid, $name, $email ?: null, $comment, $now, $now]);
            if ($systemPdo) audit_log($systemPdo, $uid ? (int)$uid : null, 'daily_word_comment_created', 'daily_word', (string)$id);
            json_response(['ok' => true, 'message' => 'Comment posted.'], 201);
        } catch (Throwable $e) {
            app_log('daily_word_comment_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to post your comment right now.'], 503);
        }
    }
    public static function reactDailyWord(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        if (!$websitePdo) { json_response(['message' => 'Reactions are temporarily unavailable.'], 503); return; }
        if ($id < 1) { json_response(['message' => 'Invalid daily word.'], 422); return; }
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
            $check = $websitePdo->prepare("SELECT id FROM daily_words WHERE id=? AND status='published' AND (published_at IS NULL OR published_at <= NOW()) LIMIT 1");
            $check->execute([$id]);
            if (!$check->fetchColumn()) { json_response(['message' => 'Daily word not found.'], 404); return; }
            if ($uid) {
                $find = $websitePdo->prepare('SELECT id FROM daily_word_reactions WHERE daily_word_id=? AND user_id=? AND reaction_type=? LIMIT 1');
                $find->execute([$id, $uid, $reaction]);
            } elseif ($session !== '') {
                $find = $websitePdo->prepare('SELECT id FROM daily_word_reactions WHERE daily_word_id=? AND session_key=? AND reaction_type=? AND user_id IS NULL LIMIT 1');
                $find->execute([$id, $session, $reaction]);
            } else {
                json_response(['message' => 'A session key or sign-in is required to react.'], 422); return;
            }
            $existingId = $find->fetchColumn();
            if ($existingId) {
                $websitePdo->prepare('DELETE FROM daily_word_reactions WHERE id=?')->execute([(int)$existingId]);
                json_response(['ok' => true, 'toggled' => 'off']);
            } else {
                $websitePdo->prepare('INSERT INTO daily_word_reactions (daily_word_id,user_id,reaction_type,session_key,created_at) VALUES (?,?,?,?,?)')
                    ->execute([$id, $uid, $reaction, $session ?: null, $now]);
                json_response(['ok' => true, 'toggled' => 'on']);
            }
        } catch (Throwable $e) {
            app_log('daily_word_reaction_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to save your reaction right now.'], 503);
        }
    }
    public static function dailyWordReactions(?PDO $pdo, int $id): void {
        if (!$pdo) { json_response(['message' => 'Reactions are temporarily unavailable.'], 503); return; }
        try {
            $stmt = $pdo->prepare("SELECT reaction_type, COUNT(*) as count FROM daily_word_reactions WHERE daily_word_id=? GROUP BY reaction_type ORDER BY count DESC LIMIT 20");
            $stmt->execute([$id]);
            $rows = $stmt->fetchAll();
            $total = 0; foreach($rows as $r) $total += (int)$r['count'];
            json_response(['reactions'=>$rows,'total'=>$total]);
        } catch (Throwable $e) { app_log('daily_word_reactions_read_failed', ['error' => get_class($e)]); json_response(['message' => 'Unable to load reactions.'], 503); }
    }
    public static function markDailyWordRead(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        if (!$websitePdo) { json_response(['message' => 'Read tracking is temporarily unavailable.'], 503); return; }
        $d = get_json_body();
        $session = sanitize_string($d['session_key'] ?? '');
        $user = null;
        try { $user = current_user($systemPdo); } catch (Throwable $e) {}
        $uid = $user['id'] ?? null;
        try {
            $check = $websitePdo->prepare("SELECT id FROM daily_words WHERE id=? AND status='published' AND (published_at IS NULL OR published_at <= NOW()) LIMIT 1");
            $check->execute([$id]);
            if (!$check->fetchColumn()) { json_response(['message' => 'Daily word not found.'], 404); return; }
            $websitePdo->prepare('INSERT IGNORE INTO daily_word_reads (daily_word_id,user_id,session_key,read_at) VALUES (?,?,?,?)')
                ->execute([$id, $uid, $session ?: bin2hex(random_bytes(6)), now_sql()]);
            json_response(['ok' => true]);
        } catch (Throwable $e) {
            app_log('daily_word_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to record this reading right now.'], 503);
        }
    }
    public static function eventComments(?PDO $pdo, int $id): void {
        if (!$pdo) { json_response(['message' => 'Comments are temporarily unavailable.'], 503); return; }
        try {
            $check = $pdo->prepare('SELECT id FROM events WHERE id=? AND is_published=1 LIMIT 1');
            $check->execute([$id]);
            if (!$check->fetchColumn()) { json_response(['message' => 'Event not found.'], 404); return; }
            $stmt=$pdo->prepare("SELECT id,name,comment,created_at FROM event_comments WHERE event_id=? AND status='approved' ORDER BY created_at DESC LIMIT 100"); $stmt->execute([$id]); json_response(['comments'=>$stmt->fetchAll()]);
        } catch(Throwable $e){ app_log('event_comments_read_failed', ['error' => get_class($e)]); json_response(['message' => 'Unable to load comments.'], 503); }
    }
    public static function addEventComment(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        if (!$websitePdo) { json_response(['message' => 'Comments are temporarily unavailable.'], 503); return; }
        $d = get_json_body();
        $comment = trim((string)($d['comment'] ?? ''));
        $user = current_user($systemPdo);
        $name = trim(sanitize_string($d['name'] ?? ($user['name'] ?? '')));
        if (app_mb_strlen($comment) < 1 || app_mb_strlen($comment) > 2000) { json_response(['message' => 'Comment must be between 1 and 2000 characters.'], 422); return; }
        if ($name === '') $name = 'Guest';
        if (app_mb_strlen($name) < 2 || app_mb_strlen($name) > 120) { json_response(['message' => 'Enter your name (2 to 120 characters).'], 422); return; }
        try {
            $check = $websitePdo->prepare('SELECT id FROM events WHERE id=? AND is_published=1 LIMIT 1');
            $check->execute([$id]);
            if (!$check->fetchColumn()) { json_response(['message' => 'Event not found.'], 404); return; }
            $uid = $user['id'] ?? null; $now = now_sql();
            $websitePdo->prepare("INSERT INTO event_comments (event_id,user_id,name,comment,status,created_at,updated_at) VALUES (?,?,?,?, 'approved',?,?)")->execute([$id,$uid,$name,$comment,$now,$now]);
            if ($systemPdo) audit_log($systemPdo, $uid ? (int)$uid : null, 'event_comment_created', 'event', (string)$id);
            json_response(['ok'=>true,'message'=>'Comment posted.'], 201);
        } catch (Throwable $e) {
            app_log('event_comment_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to post your comment right now.'], 503);
        }
    }

    public static function registerForEvent(?PDO $websitePdo, ?PDO $systemPdo, string $slugOrId): void {
        if (!$websitePdo) { json_response(['message' => 'Event registration is temporarily unavailable.'], 503); return; }
        try {
            if (ctype_digit($slugOrId)) { $stmt = $websitePdo->prepare('SELECT * FROM events WHERE id=? AND is_published=1 LIMIT 1'); $stmt->execute([(int)$slugOrId]); }
            else { $stmt = $websitePdo->prepare('SELECT * FROM events WHERE slug=? AND is_published=1 LIMIT 1'); $stmt->execute([$slugOrId]); }
            $event = $stmt->fetch();
            if (!$event) { json_response(['message' => 'Event not found.'], 404); return; }
            if (empty($event['registration_enabled'])) { json_response(['message' => 'Registration is not open for this event. Please contact the ministry team for assistance.'], 422); return; }
        } catch (Throwable $e) {
            app_log('event_registration_lookup_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to check this event right now.'], 503);
            return;
        }
        $d = get_json_body();
        $name = trim(sanitize_string($d['name'] ?? ''));
        $email = strtolower(trim(sanitize_string($d['email'] ?? '')));
        $phone = trim(sanitize_string($d['phone'] ?? ''));
        $country = trim(sanitize_string($d['country'] ?? ''));
        $notes = trim((string)($d['notes'] ?? ''));
        $consent = !empty($d['consent']);
        if (app_mb_strlen($name) < 2 || app_mb_strlen($name) > 180 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 180
            || strlen($phone) > 60 || app_mb_strlen($country) > 120 || app_mb_strlen($notes) > 2000) {
            json_response(['message' => 'Enter your full name, a valid email address, and check the phone, country, and notes fields.'], 422);
            return;
        }
        if (!$consent) { json_response(['message' => 'Please consent to the ministry contacting you about this event.'], 422); return; }
        $user = null;
        try { $user = current_user($systemPdo); } catch (Throwable $e) {}
        try {
            $websitePdo->beginTransaction();
            $lock = $websitePdo->prepare('SELECT id,title,capacity,registration_enabled,is_published,is_paid,price,currency,start_date,location FROM events WHERE id=? FOR UPDATE');
            $lock->execute([(int)$event['id']]);
            $locked = $lock->fetch();
            if (!$locked || empty($locked['is_published']) || empty($locked['registration_enabled'])) {
                $websitePdo->rollBack();
                json_response(['message' => 'Registration is no longer open for this event.'], 409);
                return;
            }
            $dup = $websitePdo->prepare("SELECT id FROM event_registrations WHERE event_id=? AND email=? AND status IN ('registered','confirmed') LIMIT 1");
            $dup->execute([(int)$locked['id'], $email]);
            if ($dup->fetchColumn()) {
                $websitePdo->rollBack();
                json_response(['message' => 'This email address is already registered for this event.'], 409);
                return;
            }
            if ($locked['capacity'] !== null && $locked['capacity'] !== '' && (int)$locked['capacity'] > 0) {
                $count = $websitePdo->prepare("SELECT COUNT(*) FROM event_registrations WHERE event_id=? AND status IN ('registered','confirmed')");
                $count->execute([(int)$locked['id']]);
                if ((int)$count->fetchColumn() >= (int)$locked['capacity']) {
                    $websitePdo->rollBack();
                    json_response(['message' => 'This event has reached its registration capacity.'], 409);
                    return;
                }
            }
            $now = now_sql();
            $ins = $websitePdo->prepare("INSERT INTO event_registrations (event_id,user_id,name,email,phone,country,notes,status,created_at) VALUES (?,?,?,?,?,?,?,'registered',?)");
            $ins->execute([(int)$locked['id'], $user['id'] ?? null, $name, $email, $phone ?: null, $country ?: null, $notes ?: null, $now]);
            $regId = (int)$websitePdo->lastInsertId();
            $websitePdo->commit();
            if ($systemPdo) {
                self::notifyRoles($systemPdo, ['super_admin','ministry_admin','events_manager','communications_officer','founder','executive_director'], 'event_registration', 'New event registration', $name . ' registered for ' . (string)$locked['title'] . '.', '/admin/events?event=' . (int)$locked['id']);
                audit_log($systemPdo, isset($user['id']) ? (int)$user['id'] : null, 'event_registration_created', 'event_registration', (string)$regId, ['event_id' => (int)$locked['id']]);
            }
            $message = 'Your registration has been received. The ministry team will contact you with any updates.';
            if (!empty($locked['is_paid'])) $message .= ' This is a paid event; the ministry team will follow up with payment instructions.';
            json_response(['ok' => true, 'id' => $regId, 'status' => 'registered', 'message' => $message], 201);
        } catch (Throwable $e) {
            if ($websitePdo->inTransaction()) $websitePdo->rollBack();
            app_log('event_registration_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to complete your registration right now. Please try again.'], 503);
        }
    }

    public static function adminEventRegistrations(?PDO $websitePdo, ?PDO $systemPdo, int $eventId): void {
        $user = require_auth($systemPdo);
        require_role($user, self::CONTENT_ROLES);
        if (!$websitePdo) { json_response(['message' => 'Event storage is unavailable.'], 503); return; }
        if ($eventId < 1) { json_response(['message' => 'Invalid event.'], 422); return; }
        try {
            $ev = $websitePdo->prepare('SELECT id,title,slug,start_date,end_date,location,capacity,registration_enabled,is_paid,price,currency FROM events WHERE id=? LIMIT 1');
            $ev->execute([$eventId]);
            $event = $ev->fetch();
            if (!$event) { json_response(['message' => 'Event not found.'], 404); return; }
            $st = $websitePdo->prepare('SELECT id,event_id,user_id,name,email,phone,country,notes,status,created_at FROM event_registrations WHERE event_id=? ORDER BY id DESC LIMIT 1000');
            $st->execute([$eventId]);
            $rows = $st->fetchAll();
            $counts = ['registered' => 0, 'confirmed' => 0, 'cancelled' => 0];
            foreach ($rows as $row) { $s = (string)$row['status']; if (isset($counts[$s])) $counts[$s]++; }
            json_response([
                'data' => $rows,
                'event' => $event,
                'counts' => [
                    'registered' => $counts['registered'], 'confirmed' => $counts['confirmed'], 'cancelled' => $counts['cancelled'],
                    'active' => $counts['registered'] + $counts['confirmed'],
                    'capacity' => $event['capacity'] !== null && $event['capacity'] !== '' ? (int)$event['capacity'] : null,
                ],
            ]);
        } catch (Throwable $e) {
            app_log('admin_event_registrations_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load event registrations.'], 503);
        }
    }

    public static function adminUpdateEventRegistration(?PDO $websitePdo, ?PDO $systemPdo, int $registrationId): void {
        $user = require_auth($systemPdo);
        require_role($user, self::CONTENT_ROLES);
        if (!$websitePdo) { json_response(['message' => 'Event storage is unavailable.'], 503); return; }
        if ($registrationId < 1) { json_response(['message' => 'Invalid registration.'], 422); return; }
        $d = get_json_body();
        $status = sanitize_string($d['status'] ?? '');
        if (!in_array($status, ['registered', 'confirmed', 'cancelled'], true)) { json_response(['message' => 'Invalid registration status.'], 422); return; }
        try {
            $stmt = $websitePdo->prepare('UPDATE event_registrations SET status=? WHERE id=?');
            $stmt->execute([$status, $registrationId]);
            if ($stmt->rowCount() === 0) {
                $exists = $websitePdo->prepare('SELECT id FROM event_registrations WHERE id=?');
                $exists->execute([$registrationId]);
                if (!$exists->fetchColumn()) { json_response(['message' => 'Registration not found.'], 404); return; }
            }
            if ($systemPdo) audit_log($systemPdo, (int)$user['id'], 'event_registration_updated', 'event_registration', (string)$registrationId, ['status' => $status]);
            json_response(['ok' => true, 'message' => 'Registration status updated.']);
        } catch (Throwable $e) {
            app_log('admin_event_registration_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update this registration.'], 503);
        }
    }

    public static function search(?PDO $pdo): void {
        if (!$pdo) { json_response(['message' => 'Search is temporarily unavailable.'], 503); return; }
        $q = trim(sanitize_string($_GET['q'] ?? ''));
        if (app_mb_strlen($q) < 2) { json_response(['query' => $q, 'results' => [], 'total' => 0]); return; }
        if (app_mb_strlen($q) > 100) { json_response(['message' => 'Search query is too long (maximum 100 characters).'], 422); return; }
        $like = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q) . '%';
        $results = [];
        $excerpt = static function (string $text, int $len = 170): string {
            $text = trim(preg_replace('/\s+/', ' ', strip_tags($text)) ?? '');
            return app_mb_strlen($text) > $len ? rtrim(app_mb_substr($text, 0, $len)) . '…' : $text;
        };
        try {
            $run = static function (string $type, string $label, string $sql, array $params, callable $map) use ($pdo, &$results): void {
                $st = $pdo->prepare($sql);
                $st->execute($params);
                foreach ($st->fetchAll() as $row) $results[] = $map($row);
            };
            $run('event', 'Event',
                'SELECT title,slug,location,start_date,description FROM events WHERE is_published=1 AND (title LIKE ? OR location LIKE ? OR description LIKE ?) ORDER BY COALESCE(start_date,"9999-12-31") ASC LIMIT 6',
                [$like, $like, $like],
                static fn(array $r): array => ['type' => 'event', 'label' => 'Event', 'title' => (string)$r['title'], 'subtitle' => trim(((string)($r['start_date'] ?? '')) . ' · ' . ((string)($r['location'] ?? '')), ' ·'), 'excerpt' => $excerpt((string)($r['description'] ?? '')), 'url' => '/events/' . rawurlencode((string)$r['slug'])]);
            $run('daily_word', 'Daily Word',
                "SELECT id,title,scripture_reference,published_at,content FROM daily_words WHERE status='published' AND (published_at IS NULL OR published_at <= NOW()) AND (title LIKE ? OR scripture_reference LIKE ? OR content LIKE ?) ORDER BY published_at DESC LIMIT 6",
                [$like, $like, $like],
                static fn(array $r): array => ['type' => 'daily_word', 'label' => 'Daily Word', 'title' => (string)$r['title'], 'subtitle' => trim((string)($r['scripture_reference'] ?? '') . ' · ' . substr((string)($r['published_at'] ?? ''), 0, 10), ' ·'), 'excerpt' => $excerpt((string)$r['content']), 'url' => '/daily-word/' . (int)$r['id']]);
            $run('mission', 'Mission',
                'SELECT title,slug,location,date_label,description FROM missions WHERE is_published=1 AND (title LIKE ? OR location LIKE ? OR description LIKE ?) ORDER BY id DESC LIMIT 6',
                [$like, $like, $like],
                static fn(array $r): array => ['type' => 'mission', 'label' => 'Mission', 'title' => (string)$r['title'], 'subtitle' => trim((string)($r['location'] ?? '') . ' · ' . (string)($r['date_label'] ?? ''), ' ·'), 'excerpt' => $excerpt((string)($r['description'] ?? '')), 'url' => '/ministry/missions/' . rawurlencode((string)$r['slug'])]);
            $run('national_gate', 'National Gate',
                'SELECT name,slug,location,scripture_ref,spiritual_significance,description FROM national_gates WHERE is_active=1 AND (name LIKE ? OR location LIKE ? OR description LIKE ? OR spiritual_significance LIKE ?) ORDER BY sort_order ASC LIMIT 6',
                [$like, $like, $like, $like],
                static fn(array $r): array => ['type' => 'national_gate', 'label' => 'National Gate', 'title' => (string)$r['name'], 'subtitle' => trim((string)($r['location'] ?? '') . ' · ' . (string)($r['scripture_ref'] ?? ''), ' ·'), 'excerpt' => $excerpt((string)($r['spiritual_significance'] ?: $r['description'])), 'url' => '/gates/national/' . rawurlencode((string)$r['slug'])]);
            $run('international_gate', 'International Gate',
                'SELECT name,slug,country,leader_name,description FROM international_gates WHERE is_active=1 AND (name LIKE ? OR country LIKE ? OR leader_name LIKE ? OR description LIKE ?) ORDER BY sort_order ASC LIMIT 6',
                [$like, $like, $like, $like],
                static fn(array $r): array => ['type' => 'international_gate', 'label' => 'International Gate', 'title' => (string)$r['name'], 'subtitle' => trim((string)($r['country'] ?? '') . ' · ' . (string)($r['leader_name'] ?? ''), ' ·'), 'excerpt' => $excerpt((string)($r['description'] ?? '')), 'url' => '/gates/international/' . rawurlencode((string)$r['slug'])]);
            $run('testimony', 'Testimony',
                "SELECT name,location,content,created_at FROM testimonies WHERE status='approved' AND (name LIKE ? OR content LIKE ?) ORDER BY is_featured DESC, created_at DESC LIMIT 6",
                [$like, $like],
                static fn(array $r): array => ['type' => 'testimony', 'label' => 'Testimony', 'title' => 'Testimony from ' . (string)$r['name'], 'subtitle' => trim((string)($r['location'] ?? '') . ' · ' . substr((string)($r['created_at'] ?? ''), 0, 10), ' ·'), 'excerpt' => $excerpt((string)$r['content']), 'url' => '/ministry/testimonies']);
            $run('announcement', 'Announcement',
                'SELECT title,body,link,published_at FROM announcements WHERE is_published=1 AND (title LIKE ? OR body LIKE ?) ORDER BY published_at DESC LIMIT 6',
                [$like, $like],
                static fn(array $r): array => ['type' => 'announcement', 'label' => 'Announcement', 'title' => (string)$r['title'], 'subtitle' => substr((string)($r['published_at'] ?? ''), 0, 10), 'excerpt' => $excerpt((string)($r['body'] ?? '')), 'url' => (string)($r['link'] ?? '') ?: '/']);
            json_response(['query' => $q, 'results' => $results, 'total' => count($results)]);
        } catch (Throwable $e) {
            app_log('search_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Search is unavailable right now. Please try again.'], 503);
        }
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
        $user = require_auth($pdo); require_role($user, self::MESSAGE_ROLES);
        if (!$pdo) { json_response(['message' => 'Message storage is unavailable.'], 503); return; }
        try { json_response(['data' => $pdo->query("SELECT * FROM contact_inquiries ORDER BY id DESC LIMIT 300")->fetchAll()]); }
        catch (Throwable $e) { app_log('admin_messages_read_failed', ['error' => get_class($e)]); json_response(['message' => 'Unable to load contact messages.'], 503); }
    }
    public static function adminPrayerRequests(?PDO $pdo): void {
        $user = require_auth($pdo); require_role($user, self::MESSAGE_ROLES);
        if (!$pdo) { json_response(['message' => 'Prayer request storage is unavailable.'], 503); return; }
        try { json_response(['data' => $pdo->query("SELECT * FROM prayer_requests ORDER BY id DESC LIMIT 300")->fetchAll()]); }
        catch (Throwable $e) { app_log('admin_prayer_requests_read_failed', ['error' => get_class($e)]); json_response(['message' => 'Unable to load prayer requests.'], 503); }
    }
    public static function adminUpdateMessage(?PDO $pdo, int $messageId): void {
        $user = require_auth($pdo);
        require_role($user, self::MESSAGE_ROLES);
        if (!$pdo) { json_response(['message' => 'Message storage is unavailable.'], 503); return; }
        if ($messageId < 1) { json_response(['message' => 'Invalid message.'], 422); return; }
        $d = get_json_body();
        $status = sanitize_string($d['status'] ?? '');
        if (!in_array($status, ['new', 'in_progress', 'responded', 'closed'], true)) { json_response(['message' => 'Invalid message status.'], 422); return; }
        $hasNote = false;
        try { $hasNote = has_col($pdo, 'contact_inquiries', 'response_note'); } catch (Throwable $e) {}
        $noteProvided = array_key_exists('response_note', $d);
        $note = $noteProvided && is_scalar($d['response_note']) ? trim((string)$d['response_note']) : null;
        if ($note !== null && app_mb_strlen($note) > 5000) { json_response(['message' => 'Response note is too long (maximum 5000 characters).'], 422); return; }
        try {
            $now = now_sql();
            $sets = ['status=?', 'updated_at=?'];
            $params = [$status, $now];
            if ($status === 'responded') { $sets[] = 'responded_at=?'; $sets[] = 'handled_by=?'; $params[] = $now; $params[] = (int)$user['id']; }
            if ($hasNote && $noteProvided) { $sets[] = 'response_note=?'; $params[] = $note === '' ? null : $note; }
            $params[] = $messageId;
            $stmt = $pdo->prepare('UPDATE contact_inquiries SET ' . implode(', ', $sets) . ' WHERE id=?');
            $stmt->execute($params);
            if ($stmt->rowCount() === 0) {
                $exists = $pdo->prepare('SELECT id FROM contact_inquiries WHERE id=?');
                $exists->execute([$messageId]);
                if (!$exists->fetch()) { json_response(['message' => 'Message not found.'], 404); return; }
            }
            audit_log($pdo, (int)$user['id'], 'contact_message_updated', 'contact_inquiry', (string)$messageId, ['status' => $status, 'reply_saved' => $noteProvided]);
            json_response(['ok' => true, 'message' => $noteProvided ? 'Contact message and response note saved.' : 'Contact message status updated.']);
        } catch (Throwable $e) {
            app_log('contact_message_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the message.'], 503);
        }
    }
    public static function adminUpdatePrayerRequest(?PDO $pdo, int $requestId): void {
        $user = require_auth($pdo);
        require_role($user, self::MESSAGE_ROLES);
        if (!$pdo) { json_response(['message' => 'Prayer request storage is unavailable.'], 503); return; }
        if ($requestId < 1) { json_response(['message' => 'Invalid prayer request.'], 422); return; }
        $d = get_json_body();
        $status = sanitize_string($d['status'] ?? '');
        if (!in_array($status, ['new', 'praying', 'responded', 'closed'], true)) { json_response(['message' => 'Invalid prayer request status.'], 422); return; }
        $hasNote = false;
        try { $hasNote = has_col($pdo, 'prayer_requests', 'response_note'); } catch (Throwable $e) {}
        $noteProvided = array_key_exists('response_note', $d);
        $note = $noteProvided && is_scalar($d['response_note']) ? trim((string)$d['response_note']) : null;
        if ($note !== null && app_mb_strlen($note) > 5000) { json_response(['message' => 'Response note is too long (maximum 5000 characters).'], 422); return; }
        try {
            $now = now_sql();
            $sets = ['status=?', 'updated_at=?'];
            $params = [$status, $now];
            if ($status === 'responded') { $sets[] = 'responded_at=?'; $params[] = $now; }
            if ($hasNote && $noteProvided) { $sets[] = 'response_note=?'; $params[] = $note === '' ? null : $note; }
            $params[] = $requestId;
            $stmt = $pdo->prepare('UPDATE prayer_requests SET ' . implode(', ', $sets) . ' WHERE id=?');
            $stmt->execute($params);
            if ($stmt->rowCount() === 0) {
                $exists = $pdo->prepare('SELECT id FROM prayer_requests WHERE id=?');
                $exists->execute([$requestId]);
                if (!$exists->fetch()) { json_response(['message' => 'Prayer request not found.'], 404); return; }
            }
            audit_log($pdo, (int)$user['id'], 'prayer_request_updated', 'prayer_request', (string)$requestId, ['status' => $status, 'note_saved' => $noteProvided]);
            json_response(['ok' => true, 'message' => $noteProvided ? 'Prayer request and response note saved.' : 'Prayer request status updated.']);
        } catch (Throwable $e) {
            app_log('prayer_request_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the prayer request.'], 503);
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
        $user = require_auth($systemPdo ?: $pdo);
        require_role($user, ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager','daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor']);
        $d = get_json_body();
        require_fields($d, ['title','scripture_reference','content']);
        if (!$pdo) { json_response(['message' => 'Daily Word storage is unavailable.'], 503); return; }
        $title = trim(sanitize_string($d['title']));
        $reference = trim(sanitize_string($d['scripture_reference']));
        $content = trim((string)$d['content']);
        $scriptureText = trim((string)($d['scripture_text'] ?? ''));
        $author = trim(sanitize_string($d['author'] ?? ($user['name'] ?? '')));
        if ($author === '') $author = (string)($user['name'] ?? 'Ministry');
        $image = trim((string)($d['featured_image_url'] ?? ''));
        $audio = trim((string)($d['audio_url'] ?? ''));
        $video = trim((string)($d['video_url'] ?? ''));
        $prayerPoints = trim((string)($d['prayer_points'] ?? ''));

        if (app_mb_strlen($title) < 1 || app_mb_strlen($title) > 255) { json_response(['message' => 'Enter a daily word title (max 255 characters).'], 422); return; }
        if (app_mb_strlen($reference) < 1 || app_mb_strlen($reference) > 255) { json_response(['message' => 'Enter the scripture reference (max 255 characters).'], 422); return; }
        if (app_mb_strlen($content) < 1 || app_mb_strlen($content) > 100000) { json_response(['message' => 'Enter the devotional content (max 100000 characters).'], 422); return; }
        if (app_mb_strlen($scriptureText) > 20000) { json_response(['message' => 'Scripture text is too long (max 20000 characters).'], 422); return; }
        if (app_mb_strlen($prayerPoints) > 20000) { json_response(['message' => 'Prayer points are too long (max 20000 characters).'], 422); return; }
        if (app_mb_strlen($author) > 180) { json_response(['message' => 'Author name is too long (max 180 characters).'], 422); return; }
        foreach ([['Featured image URL', $image], ['Audio URL', $audio], ['Video URL', $video]] as [$label, $url]) {
            if (app_mb_strlen($url) > 500) { json_response(['message' => $label . ' is too long (max 500 characters).'], 422); return; }
            if ($url !== '' && !preg_match('#^(https?://|/)#i', $url)) { json_response(['message' => $label . ' must start with http://, https:// or /.'], 422); return; }
        }
        $status = sanitize_string($d['status'] ?? 'published');
        if (!in_array($status, ['draft','review','published','archived'], true)) { json_response(['message' => 'Select a valid daily word status.'], 422); return; }
        $now = now_sql();
        $rawPublished = trim((string)($d['published_at'] ?? ''));
        if ($rawPublished !== '') {
            $ts = strtotime($rawPublished);
            if ($ts === false) { json_response(['message' => 'Enter a valid publish date and time.'], 422); return; }
            $publishedAt = date('Y-m-d H:i:s', $ts);
        } else {
            $publishedAt = $now;
        }
        $isFeatured = filter_var($d['is_featured'] ?? false, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
        try {
            $stmt = $pdo->prepare("INSERT INTO daily_words (title,scripture_reference,scripture_text,content,author,featured_image_url,audio_url,video_url,prayer_points,status,is_featured,published_at,created_by,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
            $stmt->execute([
                $title, $reference, $scriptureText, $content, $author,
                $image !== '' ? $image : null, $audio !== '' ? $audio : null, $video !== '' ? $video : null,
                $prayerPoints, $status, $isFeatured, $publishedAt, (int)$user['id'], $now, $now,
            ]);
            $id = (int)$pdo->lastInsertId();
        } catch (Throwable $e) {
            app_log('daily_word_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to save the daily word right now. Please try again.'], 503);
            return;
        }
        if ($systemPdo) {
            if ($status === 'published' && strtotime($publishedAt) <= time()) {
                self::notifyRoles($systemPdo, ['member','super_admin','ministry_admin','communications_officer','daily_word_editor','content_editor'], 'daily_word', 'Daily Word published', $title . ' (' . $reference . ')', '/daily-word/' . $id);
            }
            audit_log($systemPdo, (int)$user['id'], 'daily_word_created', 'daily_word', (string)$id, ['status' => $status]);
        }
        json_response(['ok' => true, 'id' => $id, 'message' => 'Daily word created.'], 201);
    }
    public static function adminCreateEvent(?PDO $pdo, ?PDO $systemPdo = null): void {
        $user = require_auth($systemPdo ?: $pdo); require_role($user, self::CONTENT_ROLES);
        if (!$pdo) { json_response(['message' => 'Event storage is unavailable.'], 503); return; }
        $data = get_json_body();
        $normalized = self::validatedEventData($data, 0);
        try {
            $duplicate = $pdo->prepare('SELECT id FROM events WHERE slug=? LIMIT 1');
            $duplicate->execute([$normalized['slug']]);
            if ($duplicate->fetchColumn()) { json_response(['message' => 'Another event already uses this URL slug.'], 409); return; }
            $now = now_sql();
            $stmt = $pdo->prepare(
                'INSERT INTO events (title,slug,description,location,start_date,end_date,start_time,end_time,banner_url,is_featured,is_published,registration_enabled,is_paid,price,currency,capacity,template_key,created_by,created_at,updated_at)
                 VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
            );
            $stmt->execute([
                $normalized['title'], $normalized['slug'], $normalized['description'], $normalized['location'], $normalized['start_date'],
                $normalized['end_date'], $normalized['start_time'], $normalized['end_time'], $normalized['banner_url'],
                $normalized['is_featured'], $normalized['is_published'], $normalized['registration_enabled'], $normalized['is_paid'],
                $normalized['price'], $normalized['currency'], $normalized['capacity'], $normalized['template_key'],
                (int)$user['id'], $now, $now,
            ]);
            $id = (int)$pdo->lastInsertId();
            if ($systemPdo) {
                if ($normalized['is_published'] === 1) {
                    self::notifyRoles($systemPdo, ['member','super_admin','ministry_admin','communications_officer','events_manager'], 'event', 'Event published', $normalized['title'], '/events/' . $normalized['slug']);
                }
                audit_log($systemPdo, (int)$user['id'], 'event_created', 'event', (string)$id, ['published' => $normalized['is_published']]);
            }
            json_response(['ok' => true, 'id' => $id, 'slug' => $normalized['slug'], 'message' => $normalized['is_published'] ? 'Event created and published.' : 'Event saved as unpublished.'], 201);
        } catch (Throwable $e) {
            if ($e instanceof PDOException && (string)$e->getCode() === '23000') { json_response(['message' => 'Another event already uses this URL slug.'], 409); return; }
            app_log('admin_event_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to create this event.'], 503);
        }
    }
    public static function adminEvents(?PDO $websitePdo, ?PDO $systemPdo): void {
        $user = require_auth($systemPdo);
        require_role($user, self::CONTENT_ROLES);
        if (!$websitePdo) json_response(['message'=>'Event storage is unavailable.'],503);
        try {
            $rows = $websitePdo->query("SELECT e.*, (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id=e.id AND er.status IN ('registered','confirmed')) AS active_registrations FROM events e ORDER BY COALESCE(e.start_date,'9999-12-31') ASC, e.id DESC LIMIT 300")->fetchAll();
            json_response(['data'=>$rows]);
        } catch (Throwable $e) {
            app_log('admin_events_read_failed',['error'=>get_class($e)]);
            json_response(['message'=>'Unable to load events.'],503);
        }
    }

    private static function validatedEventData(array $data, int $eventId): array {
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
        if ($title === '' || app_mb_strlen($title) > 255 || strlen($location) > 255 || strlen($bannerUrl) > 500
            || strlen($currency) > 10 || ($description !== '' && app_mb_strlen($description) > 50000)
            || !self::validEventDate($startDate) || ($endDate !== '' && (!self::validEventDate($endDate) || $endDate < $startDate))
            || ($startTime !== '' && !preg_match('/^\d{2}:\d{2}(:\d{2})?$/', $startTime))
            || ($endTime !== '' && !preg_match('/^\d{2}:\d{2}(:\d{2})?$/', $endTime))
            || ($price !== null && $price !== '' && (!is_numeric($price) || (float)$price < 0))
            || ($capacity !== null && $capacity !== '' && (filter_var($capacity, FILTER_VALIDATE_INT) === false || (int)$capacity < 0))
            || ($bannerUrl !== '' && !preg_match('#^(https?://|/)#i', $bannerUrl))) {
            json_response(['message' => 'Check the event title, description, dates, times, price, capacity, and image URL.'], 422);
        }
        $slug = $slug !== '' ? slugify($slug) : slugify($title);
        if ($slug === '') { json_response(['message' => 'Enter a valid event URL slug.'], 422); }
        return [
            'title' => $title, 'slug' => $slug, 'description' => $description, 'location' => $location,
            'start_date' => $startDate, 'end_date' => $endDate !== '' ? $endDate : null,
            'start_time' => $startTime !== '' ? $startTime : null, 'end_time' => $endTime !== '' ? $endTime : null,
            'banner_url' => $bannerUrl !== '' ? $bannerUrl : null,
            'is_featured' => self::boolInput($data['is_featured'] ?? false),
            'is_published' => self::boolInput($data['is_published'] ?? false),
            'registration_enabled' => self::boolInput($data['registration_enabled'] ?? false),
            'is_paid' => self::boolInput($data['is_paid'] ?? false),
            'price' => $price === '' || $price === null ? null : (float)$price,
            'currency' => $currency !== '' ? $currency : 'UGX',
            'capacity' => $capacity === '' || $capacity === null ? null : (int)$capacity,
            'template_key' => trim((string)($data['template_key'] ?? '')) ?: null,
        ];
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
        if (!$websitePdo) { json_response(['message' => 'Settings storage is unavailable. Your changes were not saved.'], 503); return; }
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
        try {
            $stmt = $websitePdo->prepare("INSERT INTO ministry_settings (setting_key, setting_value, updated_at, created_at) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_at=VALUES(updated_at)");
            $now = now_sql();
            $websitePdo->beginTransaction();
            foreach ($clean as $k => $v) $stmt->execute([$k, $v, $now, $now]);
            $websitePdo->commit();
            if ($systemPdo) audit_log($systemPdo, (int)$user['id'], 'settings_updated', 'ministry_settings', null, ['keys'=>array_keys($clean)]);
            json_response(['ok'=>true,'settings'=>public_settings($websitePdo),'message'=>'Ministry settings saved.']);
        } catch (Throwable $e) {
            if ($websitePdo->inTransaction()) $websitePdo->rollBack();
            app_log('settings_save_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to save ministry settings right now.'], 503);
        }
    }

    public static function systemInfo(?PDO $systemPdo, ?PDO $websitePdo): void {
        $user = require_auth($systemPdo);
        require_role($user, ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','finance_officer']);
        $cfg = app_config();
        $mail = $cfg['mail'] ?? [];
        $pesapal = $cfg['pesapal'] ?? [];
        $ai = $cfg['ai'] ?? [];
        json_response(['data' => [
            'php_version' => PHP_VERSION,
            'app_env' => (string)($cfg['app_env'] ?? 'unknown'),
            'app_url' => (string)($cfg['app_url'] ?? ''),
            'website_db' => db_ok($websitePdo),
            'system_db' => db_ok($systemPdo),
            'mail_configured' => !empty($mail['host']) && !empty($mail['user']),
            'pesapal_enabled' => !empty($pesapal['enabled']),
            'pesapal_environment' => (string)($pesapal['env'] ?? 'sandbox'),
            'ai_configured' => trim((string)($ai['api_key'] ?? '')) !== '',
            'upload_max_mb' => (int)round(((int)($cfg['uploads']['max_bytes'] ?? 0)) / 1048576),
        ]]);
    }

    public static function notifications(?PDO $pdo): void {
        $user = require_auth($pdo);
        if (!$pdo) { json_response(['message' => 'Notifications are temporarily unavailable.'], 503); return; }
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
            app_log('notifications_load_failed', ['error'=>get_class($e)]);
            json_response(['message'=>'Notifications are temporarily unavailable.'], 503);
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
        if (!$systemPdo) { json_response(['message' => 'Member dashboard is temporarily unavailable.'], 503); return; }
        $upcoming = []; $latestWord = null; $notifications = []; $giving = [];
        $givingSummary = ['count' => 0, 'confirmed_count' => 0, 'total_confirmed' => 0.0, 'currency' => 'UGX'];
        $unreadMessages = 0; $leaderCount = 0; $recentConversations = []; $prayerRequests = [];
        if ($websitePdo) {
            try {
                $upcoming = $websitePdo->query("SELECT id,title,slug,start_date,end_date,location,start_time,registration_enabled FROM events WHERE is_published=1 AND (start_date IS NULL OR start_date >= CURDATE()) ORDER BY COALESCE(start_date,'9999-12-31') ASC LIMIT 5")->fetchAll();
            } catch (Throwable $e) { app_log('member_events_failed', ['error' => get_class($e)]); }
            try {
                $latestWord = $websitePdo->query("SELECT id,title,scripture_reference,scripture_text,content,published_at,author,featured_image_url FROM daily_words WHERE status='published' AND (published_at IS NULL OR published_at <= NOW()) ORDER BY published_at DESC, id DESC LIMIT 1")->fetch() ?: null;
            } catch (Throwable $e) { app_log('member_word_failed', ['error' => get_class($e)]); }
        }
        try {
            $roles = $user['roles'] ?: ['member'];
            $placeholders = implode(',', array_fill(0, count($roles), '?'));
            $st = $systemPdo->prepare("SELECT n.id,n.type,n.title,n.body,n.link,n.created_at,
                CASE WHEN nr.id IS NOT NULL OR (n.user_id IS NOT NULL AND n.is_read=1) THEN 1 ELSE 0 END AS is_read
                FROM notifications n LEFT JOIN notification_reads nr ON nr.notification_id=n.id AND nr.user_id=?
                WHERE n.user_id=? OR n.role_name IN ($placeholders) ORDER BY n.id DESC LIMIT 10");
            $st->execute(array_merge([(int)$user['id'], (int)$user['id']], $roles));
            $notifications = $st->fetchAll();
        } catch (Throwable $e) { app_log('member_notifications_failed', ['error' => get_class($e)]); }
        try {
            $email = strtolower((string)($user['email'] ?? ''));
            if ($email !== '' && has_col($systemPdo, 'donations', 'email')) {
                $st = $systemPdo->prepare('SELECT id,amount,currency,purpose,status,merchant_reference,created_at FROM donations WHERE email=? ORDER BY id DESC LIMIT 10');
                $st->execute([$email]);
                $giving = $st->fetchAll();
                $summaryStmt = $systemPdo->prepare("SELECT COUNT(*) AS total_count, SUM(CASE WHEN status IN ('completed','payment_confirmed') THEN 1 ELSE 0 END) AS confirmed_count, COALESCE(SUM(CASE WHEN status IN ('completed','payment_confirmed') THEN amount ELSE 0 END), 0) AS total_confirmed FROM donations WHERE email=?");
                $summaryStmt->execute([$email]);
                $summary = $summaryStmt->fetch() ?: [];
                $givingSummary = [
                    'count' => (int)($summary['total_count'] ?? 0),
                    'confirmed_count' => (int)($summary['confirmed_count'] ?? 0),
                    'total_confirmed' => (float)($summary['total_confirmed'] ?? 0),
                    'currency' => (string)($giving[0]['currency'] ?? 'UGX'),
                ];
            }
        } catch (Throwable $e) { app_log('member_giving_failed', ['error' => get_class($e)]); }
        try {
            $email = strtolower((string)($user['email'] ?? ''));
            if ($email !== '' && has_col($systemPdo, 'prayer_requests', 'email')) {
                $st = $systemPdo->prepare('SELECT id,category,request_text,status,created_at,updated_at FROM prayer_requests WHERE LOWER(email)=? ORDER BY id DESC LIMIT 5');
                $st->execute([$email]);
                $prayerRequests = $st->fetchAll();
            }
        } catch (Throwable $e) { app_log('member_prayer_requests_failed', ['error' => get_class($e)]); }
        try {
            if (class_exists('MemberMessageController')) {
                $leaderRoles = MemberMessageController::LEADER_ROLES;
                if ($leaderRoles) {
                    $placeholders = implode(',', array_fill(0, count($leaderRoles), '?'));
                    $st = $systemPdo->prepare("SELECT COUNT(DISTINCT u.id) FROM users u
                        INNER JOIN user_roles ur ON ur.user_id=u.id
                        INNER JOIN roles r ON r.id=ur.role_id
                        WHERE u.status='active' AND u.id<>? AND r.name IN ($placeholders)");
                    $st->execute(array_merge([(int)$user['id']], $leaderRoles));
                    $leaderCount = (int)$st->fetchColumn();
                }
            }
        } catch (Throwable $e) { app_log('member_leader_count_failed', ['error' => get_class($e)]); }
        try {
            if (has_col($systemPdo, 'conversations', 'channel')) {
                $uid = (int)$user['id'];
                $unreadCondition = has_col($systemPdo, 'conversation_participants', 'last_read_message_id') && class_exists('MemberMessageController')
                    ? MemberMessageController::unreadCondition()
                    : '(cp.last_read_at IS NULL OR m.created_at>cp.last_read_at)';
                $countStmt = $systemPdo->prepare("SELECT COUNT(*) FROM messages m
                    INNER JOIN conversation_participants cp ON cp.conversation_id=m.conversation_id AND cp.user_id=?
                    INNER JOIN conversations c ON c.id=m.conversation_id AND c.channel='member'
                    WHERE m.sender_user_id<>? AND $unreadCondition");
                $countStmt->execute([$uid, $uid]);
                $unreadMessages = (int)$countStmt->fetchColumn();
                $recentStmt = $systemPdo->prepare("SELECT c.id,c.subject,c.type,c.status,c.updated_at,
                    (SELECT m.body FROM messages m WHERE m.conversation_id=c.id ORDER BY m.id DESC LIMIT 1) AS last_message,
                    (SELECT m.created_at FROM messages m WHERE m.conversation_id=c.id ORDER BY m.id DESC LIMIT 1) AS last_message_at,
                    (SELECT COUNT(*) FROM messages m WHERE m.conversation_id=c.id AND m.sender_user_id<>? AND $unreadCondition) AS unread_count
                    FROM conversations c
                    INNER JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=?
                    WHERE c.channel='member'
                    ORDER BY COALESCE((SELECT MAX(m2.created_at) FROM messages m2 WHERE m2.conversation_id=c.id), c.updated_at, c.created_at) DESC, c.id DESC LIMIT 3");
                $recentStmt->execute([$uid, $uid]);
                $recentConversations = $recentStmt->fetchAll();
                foreach ($recentConversations as &$recent) $recent['unread_count'] = (int)$recent['unread_count'];
                unset($recent);
            }
        } catch (Throwable $e) { app_log('member_messages_overview_failed', ['error' => get_class($e)]); }
        json_response([
            'user' => $user,
            'upcoming_events' => $upcoming,
            'latest_word' => $latestWord,
            'notifications' => $notifications,
            'giving_history' => $giving,
            'giving_summary' => $givingSummary,
            'unread_messages' => $unreadMessages,
            'leader_count' => $leaderCount,
            'recent_conversations' => $recentConversations,
            'prayer_requests' => $prayerRequests,
        ]);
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
    private static function bySlugOrId(?PDO $pdo, string $table, string $slugOrId, string $whereExtra = '1=1'): void {
        if (!$pdo) { json_response(['message' => 'Content is temporarily unavailable.'], 503); return; }
        try {
            if (ctype_digit($slugOrId)) { $stmt = $pdo->prepare("SELECT * FROM $table WHERE id=? AND $whereExtra LIMIT 1"); $stmt->execute([(int)$slugOrId]); }
            else { $stmt = $pdo->prepare("SELECT * FROM $table WHERE slug=? AND $whereExtra LIMIT 1"); $stmt->execute([$slugOrId]); }
            $row = $stmt->fetch(); if (!$row) { json_response(['message'=>'Not found'],404); return; }
            json_response(['data'=>$row]);
        } catch (Throwable $e) { app_log('content_read_failed', ['table' => $table, 'error' => get_class($e)]); json_response(['message' => 'Unable to load this content.'], 503); }
    }
    private static function simpleList(?PDO $pdo, string $sql): void {
        if (!$pdo) { json_response(['message' => 'Content is temporarily unavailable.'], 503); return; }
        try { json_response(['data' => $pdo->query($sql)->fetchAll()]); }
        catch (Throwable $e) { app_log('content_list_failed', ['error' => get_class($e)]); json_response(['message' => 'Unable to load content.'], 503); }
    }
}
