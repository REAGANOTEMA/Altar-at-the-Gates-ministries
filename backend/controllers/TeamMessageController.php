<?php
declare(strict_types=1);

final class TeamMessageController {
    private const TEAM_ROLES = [
        'super_admin', 'founder', 'executive_director', 'ministry_admin',
        'board_member', 'board_chair', 'committee_chair', 'assistant_chair',
        'national_gate_coordinator', 'international_gate_coordinator', 'events_manager', 'missions_manager',
        'daily_word_editor', 'communications_officer', 'prayer_coordinator',
        'finance_officer', 'accountant', 'media_manager', 'content_editor',
    ];

    private static function readReceiptEnabled(PDO $pdo): bool {
        return has_col($pdo, 'conversation_participants', 'last_read_message_id');
    }

    private static function unreadCondition(PDO $pdo): string {
        return self::readReceiptEnabled($pdo)
            ? "((cp.last_read_message_id IS NOT NULL AND m.id > cp.last_read_message_id) OR (cp.last_read_message_id IS NULL AND (cp.last_read_at IS NULL OR m.created_at > cp.last_read_at)))"
            : "(cp.last_read_at IS NULL OR m.created_at>cp.last_read_at)";
    }

    private static function markRead(PDO $pdo, int $conversationId, int $userId, int $lastMessageId): void {
        if (self::readReceiptEnabled($pdo)) {
            $pdo->prepare('UPDATE conversation_participants SET last_read_at=?, last_read_message_id=GREATEST(COALESCE(last_read_message_id,0), ?) WHERE conversation_id=? AND user_id=?')
                ->execute([now_sql(), max(0, $lastMessageId), $conversationId, $userId]);
        } else {
            $pdo->prepare('UPDATE conversation_participants SET last_read_at=? WHERE conversation_id=? AND user_id=?')
                ->execute([now_sql(), $conversationId, $userId]);
        }
    }

    private static function actor(?PDO $pdo): array {
        $user = require_auth($pdo);
        require_role($user, self::TEAM_ROLES);
        return $user;
    }

    private static function requireParticipant(PDO $pdo, int $conversationId, int $userId): array {
        $channelSql = has_col($pdo, 'conversations', 'channel') ? " AND c.channel='team'" : '';
        $stmt = $pdo->prepare("SELECT c.*, cp.last_read_at FROM conversations c INNER JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=? WHERE c.id=?$channelSql LIMIT 1");
        $stmt->execute([$userId, $conversationId]);
        $row = $stmt->fetch();
        if (!$row) { json_response(['message' => 'Conversation not found.'], 404); }
        return $row;
    }

    private static function notifyUsers(PDO $pdo, array $userIds, int $excludeUserId, string $type, string $title, string $body, string $link): void {
        $title = trim($title);
        if ($title === '') $title = 'New message';
        $title = app_mb_substr($title, 0, 250);
        $body = app_mb_substr(trim($body), 0, 500);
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
            app_log('team_message_notify_failed', ['error' => get_class($e)]);
        }
    }

    public static function contacts(?PDO $pdo): void {
        $user = self::actor($pdo);
        try {
            $rolePlaceholders = implode(',', array_fill(0, count(self::TEAM_ROLES), '?'));
            $stmt = $pdo->prepare("SELECT u.id,u.name,u.email,u.status,
                (SELECT r.label FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=u.id ORDER BY r.label LIMIT 1) AS role_label
                FROM users u WHERE u.status='active'
                AND EXISTS (SELECT 1 FROM user_roles ur2 INNER JOIN roles r2 ON r2.id=ur2.role_id WHERE ur2.user_id=u.id AND r2.name IN ($rolePlaceholders))
                ORDER BY u.name LIMIT 500");
            $stmt->execute(self::TEAM_ROLES);
            json_response(['data' => $stmt->fetchAll(), 'me' => ['id' => (int)$user['id'], 'name' => $user['name']]]);
        } catch (Throwable $e) {
            app_log('team_contacts_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load team contacts.'], 503);
        }
    }

    public static function listConversations(?PDO $pdo): void {
        $user = self::actor($pdo);
        $uid = (int)$user['id'];
        try {
            $channelSql = has_col($pdo, 'conversations', 'channel') ? " WHERE c.channel='team'" : '';
            $unread = self::unreadCondition($pdo);
            $sql = "SELECT c.id,c.subject,c.type,c.status,c.created_by,c.created_at,c.updated_at,
                (SELECT m.body FROM messages m WHERE m.conversation_id=c.id ORDER BY m.id DESC LIMIT 1) AS last_message,
                (SELECT m.created_at FROM messages m WHERE m.conversation_id=c.id ORDER BY m.id DESC LIMIT 1) AS last_message_at,
                (SELECT COUNT(*) FROM messages m WHERE m.conversation_id=c.id AND m.sender_user_id<>? AND $unread) AS unread_count
                FROM conversations c INNER JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=?$channelSql
                ORDER BY COALESCE((SELECT MAX(m2.created_at) FROM messages m2 WHERE m2.conversation_id=c.id), c.updated_at, c.created_at) DESC, c.id DESC LIMIT 100";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$uid, $uid]);
            $conversations = $stmt->fetchAll();
            $participantStmt = $pdo->prepare('SELECT cp.user_id, cp.last_read_at, u.name FROM conversation_participants cp INNER JOIN users u ON u.id=cp.user_id WHERE cp.conversation_id=? ORDER BY u.name');
            $unreadTotal = 0;
            foreach ($conversations as &$conversation) {
                $participantStmt->execute([(int)$conversation['id']]);
                $conversation['participants'] = $participantStmt->fetchAll();
                $conversation['unread_count'] = (int)$conversation['unread_count'];
                $unreadTotal += $conversation['unread_count'];
            }
            unset($conversation);
            json_response(['data' => $conversations, 'unread_total' => $unreadTotal]);
        } catch (Throwable $e) {
            app_log('team_conversations_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load team conversations.'], 503);
        }
    }

    public static function createConversation(?PDO $pdo): void {
        $user = self::actor($pdo);
        $uid = (int)$user['id'];
        $d = get_json_body();
        $subject = trim(sanitize_string($d['subject'] ?? ''));
        $body = trim((string)($d['body'] ?? ''));
        $type = sanitize_string($d['type'] ?? 'direct');
        if (!in_array($type, ['direct', 'support', 'prayer', 'admin'], true)) $type = 'direct';
        $rawIds = is_array($d['participant_ids'] ?? null) ? $d['participant_ids'] : [];
        $participantIds = [];
        foreach ($rawIds as $id) {
            if (filter_var($id, FILTER_VALIDATE_INT) === false) continue;
            $id = (int)$id;
            if ($id > 0 && $id !== $uid) $participantIds[] = $id;
        }
        $participantIds = array_values(array_unique($participantIds));
        if (app_mb_strlen($subject) < 2 || app_mb_strlen($subject) > 255) { json_response(['message' => 'Enter a subject between 2 and 255 characters.'], 422); return; }
        if (app_mb_strlen($body) < 1 || app_mb_strlen($body) > 5000) { json_response(['message' => 'Enter a message between 1 and 5000 characters.'], 422); return; }
        if (count($participantIds) < 1) { json_response(['message' => 'Select at least one team member to message.'], 422); return; }
        if (count($participantIds) > 50) { json_response(['message' => 'A conversation can include at most 50 team members.'], 422); return; }
        try {
            $placeholders = implode(',', array_fill(0, count($participantIds), '?'));
            $rolePlaceholders = implode(',', array_fill(0, count(self::TEAM_ROLES), '?'));
            $check = $pdo->prepare("SELECT DISTINCT u.id FROM users u INNER JOIN user_roles ur ON ur.user_id=u.id INNER JOIN roles r ON r.id=ur.role_id WHERE u.status='active' AND u.id IN ($placeholders) AND r.name IN ($rolePlaceholders)");
            $check->execute(array_merge($participantIds, self::TEAM_ROLES));
            $valid = array_map('intval', $check->fetchAll(PDO::FETCH_COLUMN));
            $missing = array_diff($participantIds, $valid);
            if ($missing) { json_response(['message' => 'One or more selected team members are unavailable.'], 422); return; }
            $now = now_sql();
            $pdo->beginTransaction();
            if (has_col($pdo, 'conversations', 'channel')) {
                $pdo->prepare("INSERT INTO conversations (subject,type,channel,created_by,status,created_at,updated_at) VALUES (?,?,'team',?,'open',?,?)")->execute([$subject, $type, $uid, $now, $now]);
            } else {
                $pdo->prepare("INSERT INTO conversations (subject,type,created_by,status,created_at,updated_at) VALUES (?,?,?,'open',?,?)")->execute([$subject, $type, $uid, $now, $now]);
            }
            $conversationId = (int)$pdo->lastInsertId();
            $partStmt = $pdo->prepare('INSERT INTO conversation_participants (conversation_id,user_id,last_read_at) VALUES (?,?,?)');
            $partStmt->execute([$conversationId, $uid, $now]);
            foreach ($participantIds as $pid) $partStmt->execute([$conversationId, $pid, null]);
            $pdo->prepare('INSERT INTO messages (conversation_id,sender_user_id,body,is_system,created_at) VALUES (?,?,?,0,?)')->execute([$conversationId, $uid, $body, $now]);
            $firstMessageId = (int)$pdo->lastInsertId();
            if (self::readReceiptEnabled($pdo)) {
                $pdo->prepare('UPDATE conversation_participants SET last_read_message_id=? WHERE conversation_id=? AND user_id=?')
                    ->execute([$firstMessageId, $conversationId, $uid]);
            }
            $pdo->commit();
            $link = '/admin/messages?tab=team&conversation=' . $conversationId;
            self::notifyUsers($pdo, $participantIds, $uid, 'team_message', 'New message: ' . $subject, app_mb_substr($body, 0, 160), $link);
            audit_log($pdo, $uid, 'team_conversation_created', 'conversation', (string)$conversationId, ['participants' => $participantIds]);
            json_response(['ok' => true, 'id' => $conversationId, 'message' => 'Conversation started.'], 201);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('team_conversation_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to start the conversation right now.'], 503);
        }
    }

    public static function getConversation(?PDO $pdo, int $conversationId): void {
        $user = self::actor($pdo);
        $uid = (int)$user['id'];
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        try {
            $conversation = self::requireParticipant($pdo, $conversationId, $uid);
            $participants = $pdo->prepare('SELECT cp.user_id, cp.last_read_at, u.name, u.email FROM conversation_participants cp INNER JOIN users u ON u.id=cp.user_id WHERE cp.conversation_id=? ORDER BY u.name');
            $participants->execute([$conversationId]);
            $messages = $pdo->prepare('SELECT m.id,m.conversation_id,m.sender_user_id,m.body,m.is_system,m.created_at,u.name AS sender_name FROM messages m LEFT JOIN users u ON u.id=m.sender_user_id WHERE m.conversation_id=? ORDER BY m.id ASC LIMIT 500');
            $messages->execute([$conversationId]);
            $rows = $messages->fetchAll();
            $lastMessageId = $rows ? (int)$rows[count($rows) - 1]['id'] : 0;
            self::markRead($pdo, $conversationId, $uid, $lastMessageId);
            unset($conversation['last_read_at']);
            json_response(['conversation' => $conversation, 'participants' => $participants->fetchAll(), 'messages' => $rows, 'me' => ['id' => $uid]]);
        } catch (Throwable $e) {
            app_log('team_conversation_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load this conversation.'], 503);
        }
    }

    public static function postMessage(?PDO $pdo, int $conversationId): void {
        $user = self::actor($pdo);
        $uid = (int)$user['id'];
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        $d = get_json_body();
        $body = trim((string)($d['body'] ?? ''));
        if (app_mb_strlen($body) < 1 || app_mb_strlen($body) > 5000) { json_response(['message' => 'Enter a message between 1 and 5000 characters.'], 422); return; }
        try {
            $conversation = self::requireParticipant($pdo, $conversationId, $uid);
            if ((string)$conversation['status'] === 'closed') { json_response(['message' => 'This conversation is closed. Reopen it before sending a message.'], 409); return; }
            $participants = $pdo->prepare('SELECT user_id FROM conversation_participants WHERE conversation_id=?');
            $participants->execute([$conversationId]);
            $recipientIds = array_map('intval', $participants->fetchAll(PDO::FETCH_COLUMN));
            $now = now_sql();
            $pdo->beginTransaction();
            $pdo->prepare('INSERT INTO messages (conversation_id,sender_user_id,body,is_system,created_at) VALUES (?,?,?,0,?)')->execute([$conversationId, $uid, $body, $now]);
            $messageId = (int)$pdo->lastInsertId();
            $pdo->prepare('UPDATE conversations SET updated_at=? WHERE id=?')->execute([$now, $conversationId]);
            if (self::readReceiptEnabled($pdo)) {
                $pdo->prepare('UPDATE conversation_participants SET last_read_at=?, last_read_message_id=GREATEST(COALESCE(last_read_message_id,0), ?) WHERE conversation_id=? AND user_id=?')
                    ->execute([$now, $messageId, $conversationId, $uid]);
            } else {
                $pdo->prepare('UPDATE conversation_participants SET last_read_at=? WHERE conversation_id=? AND user_id=?')->execute([$now, $conversationId, $uid]);
            }
            $pdo->commit();
            $subject = (string)($conversation['subject'] ?? 'Team message');
            self::notifyUsers($pdo, $recipientIds, $uid, 'team_message', 'New message: ' . $subject, app_mb_substr($body, 0, 160), '/admin/messages?tab=team&conversation=' . $conversationId);
            audit_log($pdo, $uid, 'team_message_sent', 'conversation', (string)$conversationId, ['message_id' => $messageId]);
            json_response(['ok' => true, 'id' => $messageId, 'message' => 'Message sent.'], 201);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('team_message_send_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to send your message right now.'], 503);
        }
    }

    public static function updateConversation(?PDO $pdo, int $conversationId): void {
        $user = self::actor($pdo);
        $uid = (int)$user['id'];
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        $d = get_json_body();
        $status = sanitize_string($d['status'] ?? '');
        if (!in_array($status, ['open', 'closed'], true)) { json_response(['message' => 'Invalid conversation status.'], 422); return; }
        try {
            self::requireParticipant($pdo, $conversationId, $uid);
            $pdo->prepare('UPDATE conversations SET status=?, updated_at=? WHERE id=?')->execute([$status, now_sql(), $conversationId]);
            audit_log($pdo, $uid, 'team_conversation_updated', 'conversation', (string)$conversationId, ['status' => $status]);
            json_response(['ok' => true, 'message' => $status === 'closed' ? 'Conversation closed.' : 'Conversation reopened.']);
        } catch (Throwable $e) {
            app_log('team_conversation_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update this conversation.'], 503);
        }
    }
}
