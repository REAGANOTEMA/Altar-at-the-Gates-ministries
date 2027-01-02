<?php
declare(strict_types=1);

/**
 * Direct member <-> ministry leader messaging.
 * Uses the shared conversations/messages tables with channel='member' so it
 * stays separate from internal team conversations (channel='team').
 */
final class MemberMessageController {
    public const LEADER_ROLES = [
        'super_admin', 'founder', 'executive_director', 'ministry_admin',
        'board_member', 'board_chair', 'committee_chair', 'assistant_chair',
        'national_gate_coordinator', 'international_gate_coordinator', 'events_manager', 'missions_manager',
        'daily_word_editor', 'communications_officer', 'prayer_coordinator',
        'finance_officer', 'accountant', 'media_manager', 'content_editor',
    ];

    private const OVERSIGHT_ROLES = [
        'super_admin', 'founder', 'executive_director', 'ministry_admin',
        'board_chair', 'committee_chair', 'assistant_chair', 'communications_officer', 'prayer_coordinator',
    ];

    private const TYPES = ['direct', 'support', 'prayer', 'admin'];
    private const TYPE_ALIASES = [
        'general' => 'direct',
        'pastoral' => 'support',
        'ministry' => 'admin',
        'leadership' => 'admin',
        'prayer_request' => 'prayer',
    ];
    private const MAX_PARTICIPANTS = 20;

    public static function unreadCondition(): string {
        return "((cp.last_read_message_id IS NOT NULL AND m.id > cp.last_read_message_id) OR (cp.last_read_message_id IS NULL AND (cp.last_read_at IS NULL OR m.created_at > cp.last_read_at)))";
    }

    private static function requireSchema(PDO $pdo): void {
        SchemaService::ensureSystem($pdo);
        if (!has_col($pdo, 'conversations', 'channel') || !has_col($pdo, 'conversation_participants', 'last_read_message_id')) {
            app_log('member_messaging_schema_missing');
            json_response(['message' => 'Member messaging is temporarily unavailable. Please apply the latest system database update.'], 503);
        }
    }

    private static function markRead(PDO $pdo, int $conversationId, int $userId, ?int $lastMessageId = null): void {
        if ($lastMessageId === null) {
            $max = $pdo->prepare('SELECT COALESCE(MAX(id),0) FROM messages WHERE conversation_id=?');
            $max->execute([$conversationId]);
            $lastMessageId = (int)$max->fetchColumn();
        }
        $pdo->prepare('UPDATE conversation_participants SET last_read_at=?, last_read_message_id=GREATEST(COALESCE(last_read_message_id,0), ?) WHERE conversation_id=? AND user_id=?')
            ->execute([now_sql(), max(0, $lastMessageId), $conversationId, $userId]);
    }

    private static function adminActor(?PDO $pdo): array {
        $user = require_auth($pdo);
        require_role($user, self::LEADER_ROLES);
        return $user;
    }

    private static function canOversee(array $user): bool {
        $roles = $user['roles'] ?? [];
        return in_array('super_admin', $roles, true) || (bool)array_intersect(self::OVERSIGHT_ROLES, $roles);
    }

    private static function leaderIds(PDO $pdo, array $ids): array {
        $ids = array_values(array_unique(array_filter(array_map('intval', $ids), static function(int $id): bool { return $id > 0; })));
        if (!$ids) return [];
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $rolePlaceholders = implode(',', array_fill(0, count(self::LEADER_ROLES), '?'));
        $stmt = $pdo->prepare("SELECT DISTINCT u.id FROM users u
            INNER JOIN user_roles ur ON ur.user_id=u.id
            INNER JOIN roles r ON r.id=ur.role_id
            WHERE u.status='active' AND u.id IN ($placeholders) AND r.name IN ($rolePlaceholders)");
        $stmt->execute(array_merge($ids, self::LEADER_ROLES));
        return array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    }

    private static function participants(PDO $pdo, int $conversationId): array {
        $rolePlaceholders = implode(',', array_fill(0, count(self::LEADER_ROLES), '?'));
        $sql = "SELECT cp.user_id, cp.last_read_at, u.name, u.email, u.avatar_url,
            (SELECT r.label FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id
                WHERE ur.user_id=u.id AND r.name IN ($rolePlaceholders) ORDER BY r.label LIMIT 1) AS role_label
            FROM conversation_participants cp
            INNER JOIN users u ON u.id=cp.user_id
            WHERE cp.conversation_id=? ORDER BY u.name";
        $stmt = $pdo->prepare($sql);
        $stmt->execute(array_merge(self::LEADER_ROLES, [$conversationId]));
        $rows = $stmt->fetchAll();
        foreach ($rows as &$row) $row['avatar_url'] = app_avatar_url($row['avatar_url'] ?? null);
        unset($row);
        return $rows;
    }

    private static function requireParticipant(PDO $pdo, int $conversationId, int $userId): array {
        $stmt = $pdo->prepare("SELECT c.*, cp.last_read_at
            FROM conversations c
            INNER JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=?
            WHERE c.id=? AND c.channel='member' LIMIT 1");
        $stmt->execute([$userId, $conversationId]);
        $row = $stmt->fetch();
        if (!$row) json_response(['message' => 'Conversation not found.'], 404);
        return $row;
    }

    private static function loadForAdmin(PDO $pdo, int $conversationId, int $userId, bool $oversight): array {
        $stmt = $pdo->prepare("SELECT c.*, cp.last_read_at,
            CASE WHEN cp.user_id IS NULL THEN 0 ELSE 1 END AS is_participant
            FROM conversations c
            LEFT JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=?
            WHERE c.id=? AND c.channel='member' LIMIT 1");
        $stmt->execute([$userId, $conversationId]);
        $row = $stmt->fetch();
        if (!$row || (!$oversight && empty($row['is_participant']))) {
            json_response(['message' => 'Conversation not found.'], 404);
        }
        $row['is_participant'] = !empty($row['is_participant']);
        return $row;
    }

    private static function notifyUsers(PDO $pdo, array $userIds, int $excludeUserId, string $type, string $title, string $body, string $link): void {
        $title = trim($title);
        if ($title === '') $title = 'New message';
        $title = app_mb_substr($title, 0, 250);
        $body = app_mb_substr(trim($body), 0, 500);
        $type = app_mb_substr($type, 0, 80);
        $link = app_mb_substr($link, 0, 500);
        $now = now_sql();
        try {
            $stmt = $pdo->prepare("INSERT INTO notifications (user_id,role_name,type,title,body,link,is_read,created_at) VALUES (?,NULL,?,?,?,?,0,?)");
            foreach (array_unique($userIds) as $uid) {
                $uid = (int)$uid;
                if ($uid <= 0 || $uid === $excludeUserId) continue;
                $stmt->execute([$uid, $type, $title, $body, $link, $now]);
            }
        } catch (Throwable $e) {
            app_log('member_message_notify_failed', ['error' => get_class($e)]);
        }
    }

    private static function normalizeType(string $raw): ?string {
        $raw = strtolower(trim($raw));
        if (isset(self::TYPE_ALIASES[$raw])) return self::TYPE_ALIASES[$raw];
        return in_array($raw, self::TYPES, true) ? $raw : null;
    }

    // ------------------------------------------------------------------ Member endpoints

    public static function leaders(?PDO $pdo): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        try {
            $rolePlaceholders = implode(',', array_fill(0, count(self::LEADER_ROLES), '?'));
            $sql = "SELECT u.id,u.name,u.email,u.avatar_url,u.status,
                (SELECT r.label FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id
                    WHERE ur.user_id=u.id AND r.name IN ($rolePlaceholders) ORDER BY r.label LIMIT 1) AS role_label
                FROM users u
                WHERE u.status='active' AND u.id<>?
                AND EXISTS (SELECT 1 FROM user_roles ur2 INNER JOIN roles r2 ON r2.id=ur2.role_id
                    WHERE ur2.user_id=u.id AND r2.name IN ($rolePlaceholders))
                ORDER BY u.name LIMIT 200";
            $stmt = $pdo->prepare($sql);
            $stmt->execute(array_merge(self::LEADER_ROLES, [$uid], self::LEADER_ROLES));
            $leaders = $stmt->fetchAll();
            foreach ($leaders as &$leader) $leader['avatar_url'] = app_avatar_url($leader['avatar_url'] ?? null);
            unset($leader);
            json_response([
                'data' => $leaders,
                'me' => ['id' => $uid, 'name' => $user['name']],
            ]);
        } catch (Throwable $e) {
            app_log('member_leaders_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load ministry leaders right now.'], 503);
        }
    }

    public static function listConversations(?PDO $pdo): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        try {
            $unread = self::unreadCondition();
            $sql = "SELECT c.id,c.subject,c.type,c.status,c.created_by,c.created_at,c.updated_at,
                (SELECT m.body FROM messages m WHERE m.conversation_id=c.id AND m.deleted_at IS NULL ORDER BY m.id DESC LIMIT 1) AS last_message,
                (SELECT m.created_at FROM messages m WHERE m.conversation_id=c.id AND m.deleted_at IS NULL ORDER BY m.id DESC LIMIT 1) AS last_message_at,
                (SELECT COUNT(*) FROM messages m WHERE m.conversation_id=c.id AND m.sender_user_id<>? AND $unread) AS unread_count
                FROM conversations c
                INNER JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=?
                WHERE c.channel='member'
                ORDER BY COALESCE((SELECT MAX(m2.created_at) FROM messages m2 WHERE m2.conversation_id=c.id), c.updated_at, c.created_at) DESC, c.id DESC LIMIT 100";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$uid, $uid]);
            $conversations = $stmt->fetchAll();
            $unreadTotal = 0;
            foreach ($conversations as &$conversation) {
                $conversation['participants'] = self::participants($pdo, (int)$conversation['id']);
                $conversation['unread_count'] = (int)$conversation['unread_count'];
                $unreadTotal += $conversation['unread_count'];
            }
            unset($conversation);
            json_response(['data' => $conversations, 'unread_total' => $unreadTotal]);
        } catch (Throwable $e) {
            app_log('member_conversations_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load your messages right now.'], 503);
        }
    }

    public static function createConversation(?PDO $pdo): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        $d = get_json_body();
        $subject = trim(sanitize_string($d['subject'] ?? ''));
        $body = trim((string)($d['body'] ?? ''));
        $type = self::normalizeType((string)($d['type'] ?? 'direct'));
        if ($type === null) { json_response(['message' => 'Select a valid message category.'], 422); return; }
        $rawIds = is_array($d['participant_ids'] ?? null) ? $d['participant_ids'] : [];
        $participantIds = [];
        foreach ($rawIds as $id) {
            if (filter_var($id, FILTER_VALIDATE_INT) === false) continue;
            $id = (int)$id;
            if ($id > 0 && $id !== $uid) $participantIds[] = $id;
        }
        $participantIds = array_values(array_unique($participantIds));
        if (app_mb_strlen($subject) < 2 || app_mb_strlen($subject) > 255) {
            json_response(['message' => 'Enter a subject between 2 and 255 characters.'], 422); return;
        }
        if (app_mb_strlen($body) < 1 || app_mb_strlen($body) > 5000) {
            json_response(['message' => 'Enter a message between 1 and 5000 characters.'], 422); return;
        }
        if (count($participantIds) < 1) {
            json_response(['message' => 'Select at least one leader to message.'], 422); return;
        }
        if (count($participantIds) > self::MAX_PARTICIPANTS) {
            json_response(['message' => 'You can select up to ' . self::MAX_PARTICIPANTS . ' leaders for one message.'], 422); return;
        }
        try {
            $validIds = self::leaderIds($pdo, $participantIds);
            $missing = array_diff($participantIds, $validIds);
            if ($missing) { json_response(['message' => 'One or more selected leaders are unavailable. Please refresh and try again.'], 422); return; }

            $now = now_sql();
            $pdo->beginTransaction();
            $pdo->prepare("INSERT INTO conversations (subject,type,channel,created_by,status,created_at,updated_at) VALUES (?,?,?,?,'open',?,?)")
                ->execute([$subject, $type, 'member', $uid, $now, $now]);
            $conversationId = (int)$pdo->lastInsertId();
            $partStmt = $pdo->prepare('INSERT INTO conversation_participants (conversation_id,user_id,last_read_at) VALUES (?,?,?)');
            $partStmt->execute([$conversationId, $uid, $now]);
            foreach ($participantIds as $pid) $partStmt->execute([$conversationId, $pid, null]);
            $pdo->prepare('INSERT INTO messages (conversation_id,sender_user_id,body,is_system,created_at) VALUES (?,?,?,0,?)')
                ->execute([$conversationId, $uid, $body, $now]);
            $firstMessageId = (int)$pdo->lastInsertId();
            $pdo->prepare('UPDATE conversation_participants SET last_read_message_id=? WHERE conversation_id=? AND user_id=?')
                ->execute([$firstMessageId, $conversationId, $uid]);
            $pdo->commit();

            $link = '/admin/messages?tab=members&conversation=' . $conversationId;
            self::notifyUsers($pdo, $participantIds, $uid, 'member_message', 'New message from ' . $user['name'] . ': ' . $subject, app_mb_substr($body, 0, 160), $link);
            audit_log($pdo, $uid, 'member_conversation_created', 'conversation', (string)$conversationId, ['participants' => $participantIds, 'type' => $type]);
            json_response(['ok' => true, 'id' => $conversationId, 'message' => 'Your message has been sent to the selected leader(s).'], 201);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('member_conversation_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to send your message right now. Please try again.'], 503);
        }
    }

    public static function getConversation(?PDO $pdo, int $conversationId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        try {
            $conversation = self::requireParticipant($pdo, $conversationId, $uid);
            $participants = self::participants($pdo, $conversationId);
            $hasRich = has_col($pdo, 'messages', 'deleted_at');
            $richCols = $hasRich ? ',m.edited_at,m.deleted_at,m.forwarded_from_id,m.reply_to_id' : '';
            $richWhere = $hasRich ? ' AND m.deleted_at IS NULL' : '';
            $messages = $pdo->prepare("SELECT m.id,m.conversation_id,m.sender_user_id,m.body,m.is_system,m.created_at$richCols,u.name AS sender_name
                FROM messages m LEFT JOIN users u ON u.id=m.sender_user_id
                WHERE m.conversation_id=?$richWhere ORDER BY m.id ASC LIMIT 500");
            $messages->execute([$conversationId]);
            $rows = $messages->fetchAll();
            $lastMessageId = $rows ? (int)$rows[count($rows) - 1]['id'] : 0;
            self::markRead($pdo, $conversationId, $uid, $lastMessageId);
            unset($conversation['last_read_at']);
            json_response(['conversation' => $conversation, 'participants' => $participants, 'messages' => $rows, 'me' => ['id' => $uid]]);
        } catch (Throwable $e) {
            app_log('member_conversation_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load this conversation right now.'], 503);
        }
    }

    public static function postMessage(?PDO $pdo, int $conversationId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        $d = get_json_body();
        $body = trim((string)($d['body'] ?? ''));
        if (app_mb_strlen($body) < 1 || app_mb_strlen($body) > 5000) {
            json_response(['message' => 'Enter a message between 1 and 5000 characters.'], 422); return;
        }
        try {
            $conversation = self::requireParticipant($pdo, $conversationId, $uid);
            if ((string)$conversation['status'] === 'closed') {
                json_response(['message' => 'This conversation is closed. Please start a new message if you need more help.'], 409); return;
            }
            $participantsStmt = $pdo->prepare('SELECT user_id FROM conversation_participants WHERE conversation_id=?');
            $participantsStmt->execute([$conversationId]);
            $recipientIds = array_map('intval', $participantsStmt->fetchAll(PDO::FETCH_COLUMN));
            $now = now_sql();
            $pdo->beginTransaction();
            $pdo->prepare('INSERT INTO messages (conversation_id,sender_user_id,body,is_system,created_at) VALUES (?,?,?,0,?)')
                ->execute([$conversationId, $uid, $body, $now]);
            $messageId = (int)$pdo->lastInsertId();
            $pdo->prepare('UPDATE conversations SET updated_at=? WHERE id=?')->execute([$now, $conversationId]);
            $pdo->prepare('UPDATE conversation_participants SET last_read_at=?, last_read_message_id=GREATEST(COALESCE(last_read_message_id,0), ?) WHERE conversation_id=? AND user_id=?')
                ->execute([$now, $messageId, $conversationId, $uid]);
            $pdo->commit();

            $subject = (string)($conversation['subject'] ?? 'Member message');
            $leaderIds = self::leaderIds($pdo, $recipientIds);
            $adminLink = '/admin/messages?tab=members&conversation=' . $conversationId;
            $portalLink = '/portal/messages?conversation=' . $conversationId;
            $title = 'New message from ' . $user['name'] . ': ' . $subject;
            foreach ($recipientIds as $rid) {
                if ($rid === $uid) continue;
                $link = in_array($rid, $leaderIds, true) ? $adminLink : $portalLink;
                self::notifyUsers($pdo, [$rid], $uid, 'member_message', $title, app_mb_substr($body, 0, 160), $link);
            }
            audit_log($pdo, $uid, 'member_message_sent', 'conversation', (string)$conversationId, ['message_id' => $messageId]);
            json_response(['ok' => true, 'id' => $messageId, 'message' => 'Message sent.'], 201);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('member_message_send_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to send your message right now. Please try again.'], 503);
        }
    }

    public static function updateConversation(?PDO $pdo, int $conversationId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        $d = get_json_body();
        $status = sanitize_string($d['status'] ?? '');
        if (!in_array($status, ['open', 'closed'], true)) { json_response(['message' => 'Invalid conversation status.'], 422); return; }
        try {
            self::requireParticipant($pdo, $conversationId, $uid);
            $pdo->prepare('UPDATE conversations SET status=?, updated_at=? WHERE id=?')->execute([$status, now_sql(), $conversationId]);
            audit_log($pdo, $uid, 'member_conversation_updated', 'conversation', (string)$conversationId, ['status' => $status]);
            json_response(['ok' => true, 'message' => $status === 'closed' ? 'Conversation closed.' : 'Conversation reopened.']);
        } catch (Throwable $e) {
            app_log('member_conversation_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update this conversation.'], 503);
        }
    }

    // ------------------------------------------------------------------ Leader admin endpoints

    public static function adminListConversations(?PDO $pdo): void {
        $user = self::adminActor($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        $oversight = self::canOversee($user);
        try {
            $unread = self::unreadCondition();
            $sql = "SELECT c.id,c.subject,c.type,c.status,c.created_by,c.created_at,c.updated_at,
                u.name AS created_by_name, u.email AS created_by_email,
                (SELECT m.body FROM messages m WHERE m.conversation_id=c.id AND m.deleted_at IS NULL ORDER BY m.id DESC LIMIT 1) AS last_message,
                (SELECT m.created_at FROM messages m WHERE m.conversation_id=c.id AND m.deleted_at IS NULL ORDER BY m.id DESC LIMIT 1) AS last_message_at,
                CASE WHEN cp.user_id IS NULL THEN 0 ELSE
                    (SELECT COUNT(*) FROM messages m WHERE m.conversation_id=c.id AND m.sender_user_id<>? AND $unread)
                END AS unread_count
                FROM conversations c
                LEFT JOIN users u ON u.id=c.created_by
                LEFT JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=?
                WHERE c.channel='member'" . ($oversight ? '' : ' AND cp.user_id IS NOT NULL') . "
                ORDER BY COALESCE((SELECT MAX(m2.created_at) FROM messages m2 WHERE m2.conversation_id=c.id), c.updated_at, c.created_at) DESC, c.id DESC LIMIT 200";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$uid, $uid]);
            $conversations = $stmt->fetchAll();
            $unreadTotal = 0;
            foreach ($conversations as &$conversation) {
                $conversation['participants'] = self::participants($pdo, (int)$conversation['id']);
                $conversation['unread_count'] = (int)$conversation['unread_count'];
                $unreadTotal += $conversation['unread_count'];
            }
            unset($conversation);
            json_response(['data' => $conversations, 'unread_total' => $unreadTotal, 'can_oversee' => $oversight]);
        } catch (Throwable $e) {
            app_log('admin_member_conversations_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load member messages right now.'], 503);
        }
    }

    public static function adminGetConversation(?PDO $pdo, int $conversationId): void {
        $user = self::adminActor($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        $oversight = self::canOversee($user);
        try {
            $conversation = self::loadForAdmin($pdo, $conversationId, $uid, $oversight);
            $participants = self::participants($pdo, $conversationId);
            $hasRich = has_col($pdo, 'messages', 'deleted_at');
            $richCols = $hasRich ? ',m.edited_at,m.deleted_at,m.forwarded_from_id,m.reply_to_id' : '';
            $richWhere = $hasRich ? ' AND m.deleted_at IS NULL' : '';
            $messages = $pdo->prepare("SELECT m.id,m.conversation_id,m.sender_user_id,m.body,m.is_system,m.created_at$richCols,u.name AS sender_name
                FROM messages m LEFT JOIN users u ON u.id=m.sender_user_id
                WHERE m.conversation_id=?$richWhere ORDER BY m.id ASC LIMIT 500");
            $messages->execute([$conversationId]);
            $rows = $messages->fetchAll();
            if ($conversation['is_participant']) {
                $lastMessageId = $rows ? (int)$rows[count($rows) - 1]['id'] : 0;
                self::markRead($pdo, $conversationId, $uid, $lastMessageId);
            }
            unset($conversation['last_read_at']);
            json_response([
                'conversation' => $conversation,
                'participants' => $participants,
                'messages' => $rows,
                'me' => ['id' => $uid],
                'can_oversee' => $oversight,
            ]);
        } catch (Throwable $e) {
            app_log('admin_member_conversation_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load this member conversation right now.'], 503);
        }
    }

    public static function adminPostMessage(?PDO $pdo, int $conversationId): void {
        $user = self::adminActor($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        $d = get_json_body();
        $body = trim((string)($d['body'] ?? ''));
        if (app_mb_strlen($body) < 1 || app_mb_strlen($body) > 5000) {
            json_response(['message' => 'Enter a reply between 1 and 5000 characters.'], 422); return;
        }
        $oversight = self::canOversee($user);
        try {
            $conversation = self::loadForAdmin($pdo, $conversationId, $uid, $oversight);
            if ((string)$conversation['status'] === 'closed') {
                json_response(['message' => 'This conversation is closed. Reopen it before sending a reply.'], 409); return;
            }
            $participantsStmt = $pdo->prepare('SELECT user_id FROM conversation_participants WHERE conversation_id=?');
            $participantsStmt->execute([$conversationId]);
            $recipientIds = array_map('intval', $participantsStmt->fetchAll(PDO::FETCH_COLUMN));
            $now = now_sql();
            $pdo->beginTransaction();
            if (!$conversation['is_participant']) {
                $pdo->prepare('INSERT INTO conversation_participants (conversation_id,user_id,last_read_at,last_read_message_id)
                    SELECT ?,?,?,NULL FROM DUAL
                    WHERE NOT EXISTS (SELECT 1 FROM conversation_participants WHERE conversation_id=? AND user_id=?)')
                    ->execute([$conversationId, $uid, $now, $conversationId, $uid]);
                $recipientIds[] = $uid;
            }
            $pdo->prepare('INSERT INTO messages (conversation_id,sender_user_id,body,is_system,created_at) VALUES (?,?,?,0,?)')
                ->execute([$conversationId, $uid, $body, $now]);
            $messageId = (int)$pdo->lastInsertId();
            $pdo->prepare('UPDATE conversations SET updated_at=? WHERE id=?')->execute([$now, $conversationId]);
            $pdo->prepare('UPDATE conversation_participants SET last_read_at=?, last_read_message_id=GREATEST(COALESCE(last_read_message_id,0), ?) WHERE conversation_id=? AND user_id=?')
                ->execute([$now, $messageId, $conversationId, $uid]);
            $pdo->commit();

            $recipientIds = array_values(array_unique(array_map('intval', $recipientIds)));
            $leaderIds = self::leaderIds($pdo, $recipientIds);
            $adminLink = '/admin/messages?tab=members&conversation=' . $conversationId;
            $portalLink = '/portal/messages?conversation=' . $conversationId;
            $subject = (string)($conversation['subject'] ?? 'Your message');
            $title = 'New reply from ' . $user['name'] . ': ' . $subject;
            foreach ($recipientIds as $rid) {
                if ($rid === $uid) continue;
                $link = in_array($rid, $leaderIds, true) ? $adminLink : $portalLink;
                self::notifyUsers($pdo, [$rid], $uid, 'member_message', $title, app_mb_substr($body, 0, 160), $link);
            }
            audit_log($pdo, $uid, 'member_message_replied', 'conversation', (string)$conversationId, ['message_id' => $messageId]);
            json_response(['ok' => true, 'id' => $messageId, 'message' => 'Reply sent.'], 201);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('admin_member_message_send_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to send your reply right now. Please try again.'], 503);
        }
    }

    public static function adminUpdateConversation(?PDO $pdo, int $conversationId): void {
        $user = self::adminActor($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        $d = get_json_body();
        $status = sanitize_string($d['status'] ?? '');
        if (!in_array($status, ['open', 'closed'], true)) { json_response(['message' => 'Invalid conversation status.'], 422); return; }
        $oversight = self::canOversee($user);
        try {
            self::loadForAdmin($pdo, $conversationId, $uid, $oversight);
            $pdo->prepare('UPDATE conversations SET status=?, updated_at=? WHERE id=?')->execute([$status, now_sql(), $conversationId]);
            audit_log($pdo, $uid, 'admin_member_conversation_updated', 'conversation', (string)$conversationId, ['status' => $status]);
            json_response(['ok' => true, 'message' => $status === 'closed' ? 'Conversation closed.' : 'Conversation reopened.']);
        } catch (Throwable $e) {
            app_log('admin_member_conversation_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update this conversation.'], 503);
        }
    }
}
