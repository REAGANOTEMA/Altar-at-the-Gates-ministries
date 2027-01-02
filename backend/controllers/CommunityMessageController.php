<?php
declare(strict_types=1);

/**
 * Member-to-member / leader-to-leader community messaging built on the existing
 * conversations + messages tables (channel='member'), with private attachments,
 * editing, deletion, forwarding, typing state, blocks and moderation reports.
 * Existing member <-> leader endpoints remain untouched for backward compatibility.
 */
final class CommunityMessageController {
    private const MAX_PARTICIPANTS = 25;
    private const MAX_BODY = 5000;
    private const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
    private const EDIT_WINDOW_SECONDS = 86400;
    private const TYPING_WINDOW_SECONDS = 9;
    private const REPORT_REASONS = ['harassment', 'spam', 'inappropriate', 'false_teaching', 'privacy', 'other'];
    private const OVERSIGHT_ROLES = ['super_admin', 'founder', 'executive_director', 'ministry_admin', 'board_chair', 'committee_chair', 'assistant_chair', 'communications_officer', 'prayer_coordinator'];

    private static function requireSchema(PDO $pdo): void {
        SchemaService::ensureSystem($pdo);
        $ok = has_col($pdo, 'conversations', 'channel')
            && has_col($pdo, 'conversation_participants', 'last_read_message_id')
            && has_col($pdo, 'messages', 'edited_at')
            && has_col($pdo, 'messages', 'deleted_at')
            && has_col($pdo, 'messages', 'forwarded_from_id')
            && has_col($pdo, 'messages', 'reply_to_id');
        foreach (['member_blocks', 'message_attachments', 'message_reports', 'conversation_typing'] as $table) {
            if ($ok) {
                try {
                    $stmt = $pdo->prepare('SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=?');
                    $stmt->execute([$table]);
                    if ((int)$stmt->fetchColumn() === 0) $ok = false;
                } catch (Throwable $e) { $ok = false; }
            }
        }
        if (!$ok) {
            app_log('community_messaging_schema_missing');
            json_response(['message' => 'Community messaging is temporarily unavailable. Please apply the latest system database migration.'], 503);
        }
    }

    private static function unreadCondition(): string {
        return MemberMessageController::unreadCondition();
    }

    private static function isLeader(array $user): bool {
        $roles = $user['roles'] ?? [];
        return in_array('super_admin', $roles, true) || (bool)array_intersect(MemberMessageController::LEADER_ROLES, $roles);
    }

    private static function canOversee(array $user): bool {
        $roles = $user['roles'] ?? [];
        return in_array('super_admin', $roles, true) || (bool)array_intersect(self::OVERSIGHT_ROLES, $roles);
    }

    private static function blockedBetween(PDO $pdo, int $a, int $b): bool {
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM member_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)');
        $stmt->execute([$a, $b, $b, $a]);
        return (int)$stmt->fetchColumn() > 0;
    }

    private static function notify(PDO $pdo, int $userId, int $excludeId, string $type, string $title, string $body, string $link): void {
        if ($userId <= 0 || $userId === $excludeId) return;
        try {
            $pdo->prepare('INSERT INTO notifications (user_id,role_name,type,title,body,link,is_read,created_at) VALUES (?,NULL,?,?,?,?,0,?)')
                ->execute([$userId, app_mb_substr($type, 0, 80), app_mb_substr($title, 0, 250), app_mb_substr($body, 0, 500), app_mb_substr($link, 0, 500), now_sql()]);
        } catch (Throwable $e) { app_log('community_message_notify_failed', ['error' => get_class($e)]); }
    }

    private static function notifyModeration(PDO $pdo, string $title, string $body, string $link): void {
        try {
            $stmt = $pdo->prepare('INSERT INTO notifications (user_id,role_name,type,title,body,link,is_read,created_at) VALUES (NULL,?,?,?,?,?,0,?)');
            foreach (['super_admin', 'ministry_admin', 'communications_officer', 'content_editor'] as $role) {
                $stmt->execute([$role, 'community_message_report', app_mb_substr($title, 0, 250), app_mb_substr($body, 0, 500), app_mb_substr($link, 0, 500), now_sql()]);
            }
        } catch (Throwable $e) { app_log('community_report_notify_failed', ['error' => get_class($e)]); }
    }

    private static function participants(PDO $pdo, int $conversationId): array {
        $rolePlaceholders = implode(',', array_fill(0, count(MemberMessageController::LEADER_ROLES), '?'));
        $sql = "SELECT cp.user_id, cp.last_read_at, cp.last_read_message_id, u.name, u.avatar_url,
                (SELECT r.label FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id
                    WHERE ur.user_id=u.id AND r.name IN ($rolePlaceholders) ORDER BY r.label LIMIT 1) AS role_label
            FROM conversation_participants cp INNER JOIN users u ON u.id=cp.user_id
            WHERE cp.conversation_id=? ORDER BY u.name";
        $stmt = $pdo->prepare($sql);
        $stmt->execute(array_merge(MemberMessageController::LEADER_ROLES, [$conversationId]));
        $rows = $stmt->fetchAll();
        foreach ($rows as &$row) {
            $row['last_read_message_id'] = $row['last_read_message_id'] !== null ? (int)$row['last_read_message_id'] : null;
            $row['avatar_url'] = app_avatar_url($row['avatar_url'] ?? null);
        }
        unset($row);
        return $rows;
    }

    private static function requireParticipant(PDO $pdo, int $conversationId, int $userId): array {
        $stmt = $pdo->prepare("SELECT c.*, cp.last_read_at, cp.last_read_message_id FROM conversations c
            INNER JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=?
            WHERE c.id=? AND c.channel='member' LIMIT 1");
        $stmt->execute([$userId, $conversationId]);
        $row = $stmt->fetch();
        if (!$row) json_response(['message' => 'Conversation not found.'], 404);
        return $row;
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

    private static function attachmentsFor(PDO $pdo, array $messageIds): array {
        if (!$messageIds) return [];
        $in = implode(',', array_fill(0, count($messageIds), '?'));
        $stmt = $pdo->prepare("SELECT id,message_id,original_name,mime_type,size_bytes,created_at FROM message_attachments WHERE message_id IN ($in) ORDER BY id ASC");
        $stmt->execute($messageIds);
        $map = [];
        foreach ($stmt->fetchAll() as $row) {
            $mid = (int)$row['message_id'];
            $map[$mid][] = [
                'id' => (int)$row['id'],
                'original_name' => (string)$row['original_name'],
                'mime_type' => (string)$row['mime_type'],
                'size_bytes' => (int)$row['size_bytes'],
                'created_at' => $row['created_at'],
                'is_image' => str_starts_with((string)$row['mime_type'], 'image/'),
            ];
        }
        return $map;
    }

    private static function privateAttachmentDir(): string {
        $dir = __DIR__ . '/../storage/private/messages';
        ensure_upload_dir($dir);
        if (!is_file($dir . '/.htaccess')) @file_put_contents($dir . '/.htaccess', "Require all denied\nDeny from all\n");
        return $dir;
    }

    /** Validate and store a single uploaded attachment; returns metadata or null when none was sent. */
    private static function storeAttachment(): ?array {
        if (empty($_FILES['attachment']) || !is_array($_FILES['attachment'])) return null;
        $file = $_FILES['attachment'];
        $error = (int)($file['error'] ?? UPLOAD_ERR_NO_FILE);
        if ($error === UPLOAD_ERR_NO_FILE) return null;
        if ($error !== UPLOAD_ERR_OK) json_response(['message' => 'The attachment upload did not complete. Please try again.'], 422);
        $size = (int)($file['size'] ?? 0);
        if ($size <= 0 || $size > self::MAX_ATTACHMENT_BYTES) json_response(['message' => 'Attachment is too large. Maximum size is 5 MB.'], 422);
        if (!is_uploaded_file($file['tmp_name'])) json_response(['message' => 'No attachment was received.'], 422);
        $allowed = [
            'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif',
            'application/pdf' => 'pdf', 'text/plain' => 'txt', 'application/msword' => 'doc',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
        ];
        $mime = 'application/octet-stream';
        if (class_exists('finfo')) {
            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $mime = (string)$finfo->file($file['tmp_name']);
        }
        if (!isset($allowed[$mime])) json_response(['message' => 'Unsupported attachment type. Allowed: JPG, PNG, WebP, GIF, PDF, TXT, DOC or DOCX.'], 422);
        $ext = $allowed[$mime];
        $original = trim(basename((string)($file['name'] ?? ('attachment.' . $ext))));
        if ($original === '') $original = 'attachment.' . $ext;
        $original = app_mb_substr(preg_replace('/[\x00-\x1F\x7F]/', '', $original) ?: ('attachment.' . $ext), 0, 200);
        $stored = 'msg_' . date('Ymd_His') . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
        $dir = self::privateAttachmentDir();
        if (!move_uploaded_file($file['tmp_name'], $dir . '/' . $stored)) json_response(['message' => 'Unable to store the attachment.'], 500);
        return ['original_name' => $original, 'stored_name' => $stored, 'mime_type' => $mime, 'size_bytes' => $size];
    }

    private static function attachToMessage(PDO $pdo, int $messageId, int $conversationId, int $uploaderId, ?array $attachment): void {
        if (!$attachment) return;
        $pdo->prepare('INSERT INTO message_attachments (message_id,conversation_id,uploader_id,original_name,stored_name,mime_type,size_bytes,created_at) VALUES (?,?,?,?,?,?,?,?)')
            ->execute([$messageId, $conversationId, $uploaderId, $attachment['original_name'], $attachment['stored_name'], $attachment['mime_type'], $attachment['size_bytes'], now_sql()]);
    }

    private static function formatMessages(PDO $pdo, array $rows, int $me): array {
        $ids = [];
        $replyIds = [];
        foreach ($rows as $row) {
            $ids[] = (int)$row['id'];
            if (!empty($row['reply_to_id'])) $replyIds[] = (int)$row['reply_to_id'];
        }
        $attachments = self::attachmentsFor($pdo, $ids);
        $replyPreviews = [];
        if ($replyIds) {
            $in = implode(',', array_fill(0, count($replyIds), '?'));
            $stmt = $pdo->prepare("SELECT m.id,m.body,m.deleted_at,u.name AS sender_name FROM messages m LEFT JOIN users u ON u.id=m.sender_user_id WHERE m.id IN ($in)");
            $stmt->execute(array_values(array_unique($replyIds)));
            foreach ($stmt->fetchAll() as $r) {
                $replyPreviews[(int)$r['id']] = [
                    'id' => (int)$r['id'],
                    'sender_name' => (string)($r['sender_name'] ?? 'Member'),
                    'body' => $r['deleted_at'] !== null ? 'Message deleted' : app_mb_substr((string)$r['body'], 0, 140),
                ];
            }
        }
        $out = [];
        foreach ($rows as $row) {
            $id = (int)$row['id'];
            $deleted = !empty($row['deleted_at']);
            $out[] = [
                'id' => $id,
                'conversation_id' => (int)$row['conversation_id'],
                'sender_user_id' => $row['sender_user_id'] !== null ? (int)$row['sender_user_id'] : null,
                'sender_name' => (string)($row['sender_name'] ?? 'Member'),
                'sender_avatar' => app_avatar_url($row['sender_avatar'] ?? null),
                'body' => $deleted ? '' : (string)$row['body'],
                'is_deleted' => $deleted,
                'is_mine' => (int)$row['sender_user_id'] === $me,
                'is_system' => (bool)$row['is_system'],
                'edited_at' => $row['edited_at'] ?? null,
                'can_edit' => !$deleted && (int)$row['sender_user_id'] === $me && !$row['is_system'] && (time() - (int)strtotime((string)$row['created_at'] . ' UTC')) <= self::EDIT_WINDOW_SECONDS,
                'deleted_at' => $row['deleted_at'] ?? null,
                'forwarded_from_id' => !empty($row['forwarded_from_id']) ? (int)$row['forwarded_from_id'] : null,
                'reply_to_id' => !empty($row['reply_to_id']) ? (int)$row['reply_to_id'] : null,
                'reply_to' => !empty($row['reply_to_id']) ? ($replyPreviews[(int)$row['reply_to_id']] ?? null) : null,
                'created_at' => $row['created_at'],
                'attachments' => $deleted ? [] : ($attachments[$id] ?? []),
            ];
        }
        return $out;
    }

    // ------------------------------------------------------------------ Directory / blocks

    public static function directory(?PDO $pdo): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        try {
            $q = trim((string)($_GET['q'] ?? ''));
            $rolePlaceholders = implode(',', array_fill(0, count(MemberMessageController::LEADER_ROLES), '?'));
            $sql = "SELECT u.id,u.name,u.avatar_url,
                    (SELECT r.label FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=u.id AND r.name IN ($rolePlaceholders) ORDER BY r.label LIMIT 1) AS role_label,
                    EXISTS(SELECT 1 FROM user_roles ur2 INNER JOIN roles r2 ON r2.id=ur2.role_id WHERE ur2.user_id=u.id AND r2.name IN ($rolePlaceholders)) AS is_leader,
                    EXISTS(SELECT 1 FROM member_blocks b WHERE b.blocker_id=? AND b.blocked_id=u.id) AS blocked_by_me
                FROM users u
                WHERE u.status='active' AND u.id<>?
                  AND NOT EXISTS (SELECT 1 FROM member_blocks b2 WHERE (b2.blocker_id=? AND b2.blocked_id=u.id) OR (b2.blocker_id=u.id AND b2.blocked_id=?))";
            $params = array_merge(MemberMessageController::LEADER_ROLES, MemberMessageController::LEADER_ROLES, [$uid, $uid, $uid, $uid]);
            if ($q !== '') {
                $sql .= ' AND (u.name LIKE ? OR u.email LIKE ?)';
                $like = '%' . str_replace(['%', '_'], ['\\%', '\\_'], $q) . '%';
                $params[] = $like; $params[] = $like;
            }
            $sql .= ' ORDER BY is_leader DESC, u.name ASC LIMIT 300';
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $rows = $stmt->fetchAll();
            foreach ($rows as &$row) {
                $row['is_leader'] = (bool)$row['is_leader'];
                $row['blocked_by_me'] = (bool)$row['blocked_by_me'];
                $row['avatar_url'] = app_avatar_url($row['avatar_url'] ?? null);
            }
            unset($row);
            json_response(['data' => $rows, 'me' => ['id' => $uid, 'name' => $user['name']]]);
        } catch (Throwable $e) {
            app_log('community_directory_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load the member directory right now.'], 503);
        }
    }

    public static function listBlocks(?PDO $pdo): void {
        $user = require_auth($pdo);
        self::requireSchema($pdo);
        try {
            $stmt = $pdo->prepare('SELECT b.blocked_id AS user_id, b.created_at, u.name, u.avatar_url FROM member_blocks b INNER JOIN users u ON u.id=b.blocked_id WHERE b.blocker_id=? ORDER BY b.created_at DESC');
            $stmt->execute([(int)$user['id']]);
            $rows = $stmt->fetchAll();
            foreach ($rows as &$row) $row['avatar_url'] = app_avatar_url($row['avatar_url'] ?? null);
            unset($row);
            json_response(['data' => $rows]);
        } catch (Throwable $e) {
            app_log('community_blocks_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load blocked members right now.'], 503);
        }
    }

    public static function block(?PDO $pdo, int $targetId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($targetId < 1 || $targetId === $uid) { json_response(['message' => 'Select a valid member to block.'], 422); return; }
        try {
            $target = $pdo->prepare("SELECT id FROM users WHERE id=? AND status='active' LIMIT 1");
            $target->execute([$targetId]);
            if (!$target->fetchColumn()) { json_response(['message' => 'Member not found.'], 404); return; }
            $pdo->prepare('INSERT IGNORE INTO member_blocks (blocker_id,blocked_id,created_at) VALUES (?,?,?)')->execute([$uid, $targetId, now_sql()]);
            audit_log($pdo, $uid, 'member_blocked', 'member_block', (string)$targetId);
            json_response(['ok' => true, 'message' => 'Member blocked. You will no longer receive direct messages or calls from this member.'], 201);
        } catch (Throwable $e) {
            app_log('community_block_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to block this member right now.'], 503);
        }
    }

    public static function unblock(?PDO $pdo, int $targetId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($targetId < 1) { json_response(['message' => 'Invalid member.'], 422); return; }
        try {
            $pdo->prepare('DELETE FROM member_blocks WHERE blocker_id=? AND blocked_id=?')->execute([$uid, $targetId]);
            audit_log($pdo, $uid, 'member_unblocked', 'member_block', (string)$targetId);
            json_response(['ok' => true, 'message' => 'Member unblocked.']);
        } catch (Throwable $e) {
            app_log('community_unblock_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to unblock this member right now.'], 503);
        }
    }

    // ------------------------------------------------------------------ Conversations

    public static function listConversations(?PDO $pdo): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        try {
            $unread = self::unreadCondition();
            $sql = "SELECT c.id,c.subject,c.type,c.status,c.created_by,c.created_at,c.updated_at,
                (SELECT m.body FROM messages m WHERE m.conversation_id=c.id AND m.deleted_at IS NULL ORDER BY m.id DESC LIMIT 1) AS last_message,
                (SELECT m.created_at FROM messages m WHERE m.conversation_id=c.id AND m.deleted_at IS NULL ORDER BY m.id DESC LIMIT 1) AS last_message_at,
                (SELECT COUNT(*) FROM messages m WHERE m.conversation_id=c.id AND m.deleted_at IS NULL AND m.sender_user_id<>? AND $unread) AS unread_count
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
                $conversation['is_group'] = count($conversation['participants']) > 2;
                $unreadTotal += $conversation['unread_count'];
            }
            unset($conversation);
            json_response(['data' => $conversations, 'unread_total' => $unreadTotal]);
        } catch (Throwable $e) {
            app_log('community_conversations_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load your conversations right now.'], 503);
        }
    }

    private static function validRecipients(PDO $pdo, int $uid, array $rawIds): array {
        $ids = [];
        foreach ($rawIds as $id) {
            if (filter_var($id, FILTER_VALIDATE_INT) === false) continue;
            $id = (int)$id;
            if ($id > 0 && $id !== $uid) $ids[] = $id;
        }
        $ids = array_values(array_unique($ids));
        if (!$ids) return [];
        $in = implode(',', array_fill(0, count($ids), '?'));
        $stmt = $pdo->prepare("SELECT id FROM users WHERE status='active' AND id IN ($in)");
        $stmt->execute($ids);
        $valid = array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
        foreach ($valid as $vid) {
            if (self::blockedBetween($pdo, $uid, $vid)) json_response(['message' => 'One or more selected members are unavailable for messaging.', 'code' => 'blocked'], 403);
        }
        if (count($valid) !== count($ids)) json_response(['message' => 'One or more selected members are unavailable. Please refresh and try again.'], 422);
        return $valid;
    }

    private static function findOrCreateDirect(PDO $pdo, int $uid, int $peerId, bool &$created): int {
        $sql = "SELECT c.id FROM conversations c
            INNER JOIN conversation_participants p1 ON p1.conversation_id=c.id AND p1.user_id=?
            INNER JOIN conversation_participants p2 ON p2.conversation_id=c.id AND p2.user_id=?
            WHERE c.channel='member' AND c.type='direct' AND c.status='open'
              AND (SELECT COUNT(*) FROM conversation_participants px WHERE px.conversation_id=c.id)=2
            ORDER BY c.id DESC LIMIT 1";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$uid, $peerId]);
        $existing = $stmt->fetchColumn();
        if ($existing) { $created = false; return (int)$existing; }
        $now = now_sql();
        $pdo->prepare("INSERT INTO conversations (subject,type,channel,created_by,status,created_at,updated_at) VALUES (?,?,?,?,'open',?,?)")
            ->execute(['Direct message', 'direct', 'member', $uid, $now, $now]);
        $cid = (int)$pdo->lastInsertId();
        $part = $pdo->prepare('INSERT INTO conversation_participants (conversation_id,user_id,last_read_at) VALUES (?,?,?)');
        $part->execute([$cid, $uid, $now]);
        $part->execute([$cid, $peerId, null]);
        $created = true;
        return $cid;
    }

    public static function createConversation(?PDO $pdo): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        $d = get_json_body();
        $isGroup = !empty($d['is_group']) || filter_var($d['is_group'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $recipientInput = $d['recipient_ids'] ?? $d['participant_ids'] ?? [];
        if (!is_array($recipientInput)) $recipientInput = [];
        $body = trim((string)($d['body'] ?? ''));
        $attachment = self::storeAttachment();
        if (app_mb_strlen($body) > self::MAX_BODY) { json_response(['message' => 'Message is too long (maximum 5000 characters).'], 422); return; }
        if ($body === '' && !$attachment) { json_response(['message' => 'Write a message or attach a file before sending.'], 422); return; }
        try {
            $recipients = self::validRecipients($pdo, $uid, $recipientInput);
            if (!$recipients) { json_response(['message' => 'Select at least one member to message.'], 422); return; }
            if (count($recipients) > self::MAX_PARTICIPANTS) { json_response(['message' => 'You can select up to ' . self::MAX_PARTICIPANTS . ' members for one conversation.'], 422); return; }
            if (count($recipients) > 1) $isGroup = true;
            $rawSubject = trim(sanitize_string($d['subject'] ?? ''));
            $now = now_sql();
            $pdo->beginTransaction();
            $createdNew = true;
            if (!$isGroup) {
                $peer = $recipients[0];
                $conversationId = self::findOrCreateDirect($pdo, $uid, $peer, $createdNew);
                $conversation = self::requireParticipant($pdo, $conversationId, $uid);
                if ($conversation['status'] === 'closed') {
                    $pdo->prepare("UPDATE conversations SET status='open', updated_at=? WHERE id=?")->execute([$now, $conversationId]);
                }
            } else {
                if ($rawSubject === '') {
                    $namesStmt = $pdo->prepare('SELECT name FROM users WHERE id IN (' . implode(',', array_fill(0, count($recipients), '?')) . ') ORDER BY name LIMIT 3');
                    $namesStmt->execute($recipients);
                    $names = $namesStmt->fetchAll(PDO::FETCH_COLUMN);
                    $rawSubject = 'Group: ' . implode(', ', $names) . (count($recipients) > 3 ? ' +' . (count($recipients) - 3) . ' more' : '');
                }
                if (app_mb_strlen($rawSubject) < 2 || app_mb_strlen($rawSubject) > 255) { $pdo->rollBack(); @unlink(self::privateAttachmentDir() . '/' . ($attachment['stored_name'] ?? '')); json_response(['message' => 'Enter a group name between 2 and 255 characters.'], 422); return; }
                $pdo->prepare("INSERT INTO conversations (subject,type,channel,created_by,status,created_at,updated_at) VALUES (?,?,?,?,'open',?,?)")
                    ->execute([$rawSubject, 'direct', 'member', $uid, $now, $now]);
                $conversationId = (int)$pdo->lastInsertId();
                $part = $pdo->prepare('INSERT INTO conversation_participants (conversation_id,user_id,last_read_at) VALUES (?,?,?)');
                $part->execute([$conversationId, $uid, $now]);
                foreach ($recipients as $rid) $part->execute([$conversationId, $rid, null]);
            }
            $pdo->prepare('INSERT INTO messages (conversation_id,sender_user_id,body,is_system,created_at) VALUES (?,?,?,0,?)')
                ->execute([$conversationId, $uid, $body, $now]);
            $messageId = (int)$pdo->lastInsertId();
            self::attachToMessage($pdo, $messageId, $conversationId, $uid, $attachment);
            $pdo->prepare('UPDATE conversation_participants SET last_read_at=?, last_read_message_id=? WHERE conversation_id=? AND user_id=?')
                ->execute([$now, $messageId, $conversationId, $uid]);
            $pdo->prepare('DELETE FROM conversation_typing WHERE conversation_id=? AND user_id=?')->execute([$conversationId, $uid]);
            $pdo->commit();

            $participantIds = array_map('intval', $pdo->query('SELECT user_id FROM conversation_participants WHERE conversation_id=' . $conversationId)->fetchAll(PDO::FETCH_COLUMN));
            foreach ($participantIds as $rid) {
                self::notify($pdo, $rid, $uid, 'community_message', 'New message from ' . $user['name'], 'Open your community inbox to read it.', '/portal/community?conversation=' . $conversationId);
            }
            audit_log($pdo, $uid, $createdNew ? 'community_conversation_created' : 'community_message_sent', 'conversation', (string)$conversationId, ['message_id' => $messageId, 'group' => $isGroup]);
            json_response(['ok' => true, 'id' => $conversationId, 'message_id' => $messageId, 'message' => 'Message sent.'], $createdNew ? 201 : 200);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            if (!empty($attachment['stored_name'])) @unlink(self::privateAttachmentDir() . '/' . $attachment['stored_name']);
            app_log('community_conversation_create_failed', ['error' => get_class($e)]);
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
            $stmt = $pdo->prepare('SELECT m.id,m.conversation_id,m.sender_user_id,m.body,m.is_system,m.created_at,m.edited_at,m.deleted_at,m.forwarded_from_id,m.reply_to_id,u.name AS sender_name,u.avatar_url AS sender_avatar
                FROM messages m LEFT JOIN users u ON u.id=m.sender_user_id
                WHERE m.conversation_id=? ORDER BY m.id ASC LIMIT 300');
            $stmt->execute([$conversationId]);
            $rows = $stmt->fetchAll();
            $lastId = 0;
            foreach ($rows as $r) $lastId = max($lastId, (int)$r['id']);
            self::markRead($pdo, $conversationId, $uid, $lastId);
            $typingStmt = $pdo->prepare('SELECT t.user_id,u.name FROM conversation_typing t INNER JOIN users u ON u.id=t.user_id WHERE t.conversation_id=? AND t.user_id<>? AND t.updated_at >= DATE_SUB(NOW(), INTERVAL ' . self::TYPING_WINDOW_SECONDS . ' SECOND)');
            $typingStmt->execute([$conversationId, $uid]);
            $otherIds = array_values(array_filter(array_map(static function($p) use ($uid) { return (int)$p['user_id']; }, $participants), static function($id) use ($uid) { return $id !== $uid; }));
            $blocked = false;
            foreach ($otherIds as $oid) if (self::blockedBetween($pdo, $uid, $oid)) { $blocked = true; break; }
            $formatted = self::formatMessages($pdo, $rows, $uid);
            $participants = self::participants($pdo, $conversationId);
            unset($conversation['last_read_at'], $conversation['last_read_message_id']);
            json_response([
                'conversation' => $conversation,
                'participants' => $participants,
                'messages' => $formatted,
                'typing' => $typingStmt->fetchAll(),
                'blocked' => $blocked,
                'me' => ['id' => $uid],
                'server_time' => now_sql(),
            ]);
        } catch (Throwable $e) {
            app_log('community_conversation_read_failed', ['error' => get_class($e)]);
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
        $replyTo = isset($d['reply_to_id']) && $d['reply_to_id'] !== '' ? (int)$d['reply_to_id'] : null;
        $attachment = self::storeAttachment();
        if (app_mb_strlen($body) > self::MAX_BODY) { json_response(['message' => 'Message is too long (maximum 5000 characters).'], 422); return; }
        if ($body === '' && !$attachment) { json_response(['message' => 'Write a message or attach a file before sending.'], 422); return; }
        try {
            $conversation = self::requireParticipant($pdo, $conversationId, $uid);
            if ($conversation['status'] === 'closed') { if ($attachment) @unlink(self::privateAttachmentDir() . '/' . $attachment['stored_name']); json_response(['message' => 'This conversation is closed. Reopen it to send a message.'], 409); return; }
            $participantsStmt = $pdo->prepare('SELECT user_id FROM conversation_participants WHERE conversation_id=?');
            $participantsStmt->execute([$conversationId]);
            $participantIds = array_map('intval', $participantsStmt->fetchAll(PDO::FETCH_COLUMN));
            foreach ($participantIds as $pid) {
                if ($pid !== $uid && self::blockedBetween($pdo, $uid, $pid)) {
                    if ($attachment) @unlink(self::privateAttachmentDir() . '/' . $attachment['stored_name']);
                    json_response(['message' => 'You can no longer send messages in this conversation.', 'code' => 'blocked'], 403); return;
                }
            }
            if ($replyTo !== null) {
                if ($replyTo < 1) { if ($attachment) @unlink(self::privateAttachmentDir() . '/' . $attachment['stored_name']); json_response(['message' => 'Invalid reply target.'], 422); return; }
                $chk = $pdo->prepare('SELECT id FROM messages WHERE id=? AND conversation_id=? AND deleted_at IS NULL LIMIT 1');
                $chk->execute([$replyTo, $conversationId]);
                if (!$chk->fetchColumn()) { if ($attachment) @unlink(self::privateAttachmentDir() . '/' . $attachment['stored_name']); json_response(['message' => 'The message you are replying to is no longer available.'], 404); return; }
            }
            $now = now_sql();
            $pdo->beginTransaction();
            $pdo->prepare('INSERT INTO messages (conversation_id,sender_user_id,body,is_system,created_at,reply_to_id) VALUES (?,?,?,0,?,?)')
                ->execute([$conversationId, $uid, $body, $now, $replyTo]);
            $messageId = (int)$pdo->lastInsertId();
            self::attachToMessage($pdo, $messageId, $conversationId, $uid, $attachment);
            $pdo->prepare('UPDATE conversations SET updated_at=? WHERE id=?')->execute([$now, $conversationId]);
            $pdo->prepare('UPDATE conversation_participants SET last_read_at=?, last_read_message_id=GREATEST(COALESCE(last_read_message_id,0), ?) WHERE conversation_id=? AND user_id=?')->execute([$now, $messageId, $conversationId, $uid]);
            $pdo->prepare('DELETE FROM conversation_typing WHERE conversation_id=? AND user_id=?')->execute([$conversationId, $uid]);
            $pdo->commit();

            foreach ($participantIds as $rid) {
                if ($rid === $uid || self::blockedBetween($pdo, $uid, $rid)) continue;
                self::notify($pdo, $rid, $uid, 'community_message', 'New message from ' . $user['name'], 'Open your community inbox to read it.', '/portal/community?conversation=' . $conversationId);
            }
            audit_log($pdo, $uid, 'community_message_sent', 'conversation', (string)$conversationId, ['message_id' => $messageId]);
            $msgStmt = $pdo->prepare('SELECT m.id,m.conversation_id,m.sender_user_id,m.body,m.is_system,m.created_at,m.edited_at,m.deleted_at,m.forwarded_from_id,m.reply_to_id,u.name AS sender_name,u.avatar_url AS sender_avatar FROM messages m LEFT JOIN users u ON u.id=m.sender_user_id WHERE m.id=?');
            $msgStmt->execute([$messageId]);
            $formatted = self::formatMessages($pdo, $msgStmt->fetchAll(), $uid);
            json_response(['ok' => true, 'id' => $messageId, 'message' => 'Message sent.', 'data' => $formatted[0] ?? null], 201);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            if (!empty($attachment['stored_name'])) @unlink(self::privateAttachmentDir() . '/' . $attachment['stored_name']);
            app_log('community_message_send_failed', ['error' => get_class($e)]);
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
        $subject = isset($d['subject']) ? trim(sanitize_string($d['subject'])) : null;
        try {
            self::requireParticipant($pdo, $conversationId, $uid);
            if ($subject !== null) {
                if (app_mb_strlen($subject) < 2 || app_mb_strlen($subject) > 255) { json_response(['message' => 'Enter a name between 2 and 255 characters.'], 422); return; }
                $pdo->prepare('UPDATE conversations SET status=?, subject=?, updated_at=? WHERE id=?')->execute([$status, $subject, now_sql(), $conversationId]);
            } else {
                $pdo->prepare('UPDATE conversations SET status=?, updated_at=? WHERE id=?')->execute([$status, now_sql(), $conversationId]);
            }
            audit_log($pdo, $uid, 'community_conversation_updated', 'conversation', (string)$conversationId, ['status' => $status]);
            json_response(['ok' => true, 'message' => $status === 'closed' ? 'Conversation closed.' : 'Conversation reopened.']);
        } catch (Throwable $e) {
            app_log('community_conversation_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update this conversation right now.'], 503);
        }
    }

    // ------------------------------------------------------------------ Message edit / delete / forward

    private static function loadMessageForMember(PDO $pdo, int $messageId, int $uid): array {
        $stmt = $pdo->prepare("SELECT m.*, c.channel, c.status AS conversation_status FROM messages m
            INNER JOIN conversations c ON c.id=m.conversation_id
            INNER JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=?
            WHERE m.id=? AND c.channel='member' LIMIT 1");
        $stmt->execute([$uid, $messageId]);
        $row = $stmt->fetch();
        if (!$row) json_response(['message' => 'Message not found.'], 404);
        return $row;
    }

    public static function updateMessage(?PDO $pdo, int $messageId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($messageId < 1) { json_response(['message' => 'Invalid message.'], 422); return; }
        $d = get_json_body();
        $body = trim((string)($d['body'] ?? ''));
        if (app_mb_strlen($body) < 1 || app_mb_strlen($body) > self::MAX_BODY) { json_response(['message' => 'Enter a message between 1 and 5000 characters.'], 422); return; }
        try {
            $msg = self::loadMessageForMember($pdo, $messageId, $uid);
            if ((int)$msg['sender_user_id'] !== $uid) { json_response(['message' => 'You can only edit your own messages.'], 403); return; }
            if (!empty($msg['deleted_at'])) { json_response(['message' => 'Deleted messages cannot be edited.'], 409); return; }
            if ((bool)$msg['is_system']) { json_response(['message' => 'System messages cannot be edited.'], 403); return; }
            if (time() - (int)strtotime((string)$msg['created_at'] . ' UTC') > self::EDIT_WINDOW_SECONDS) { json_response(['message' => 'Messages can only be edited within 24 hours of sending.'], 409); return; }
            $pdo->prepare('UPDATE messages SET body=?, edited_at=? WHERE id=?')->execute([$body, now_sql(), $messageId]);
            audit_log($pdo, $uid, 'community_message_edited', 'message', (string)$messageId);
            json_response(['ok' => true, 'message' => 'Message updated.', 'edited_at' => now_sql()]);
        } catch (Throwable $e) {
            app_log('community_message_edit_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to edit this message right now.'], 503);
        }
    }

    public static function deleteMessage(?PDO $pdo, int $messageId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($messageId < 1) { json_response(['message' => 'Invalid message.'], 422); return; }
        try {
            $msg = self::loadMessageForMember($pdo, $messageId, $uid);
            $isOwner = (int)$msg['sender_user_id'] === $uid;
            if (!$isOwner && !self::canOversee($user)) { json_response(['message' => 'You can only delete your own messages.'], 403); return; }
            if (!empty($msg['deleted_at'])) { json_response(['ok' => true, 'message' => 'Message already deleted.']); return; }
            $files = $pdo->prepare('SELECT stored_name FROM message_attachments WHERE message_id=?');
            $files->execute([$messageId]);
            $stored = $files->fetchAll(PDO::FETCH_COLUMN);
            $pdo->beginTransaction();
            $pdo->prepare("UPDATE messages SET body='', deleted_at=?, deleted_by=? WHERE id=?")->execute([now_sql(), $uid, $messageId]);
            $pdo->prepare('DELETE FROM message_attachments WHERE message_id=?')->execute([$messageId]);
            $pdo->commit();
            $dir = self::privateAttachmentDir();
            foreach ($stored as $name) {
                $path = realpath($dir . '/' . basename((string)$name));
                if ($path && str_starts_with(str_replace('\\', '/', $path), str_replace('\\', '/', $dir) . '/')) @unlink($path);
            }
            audit_log($pdo, $uid, $isOwner ? 'community_message_deleted' : 'community_message_moderated', 'message', (string)$messageId);
            json_response(['ok' => true, 'message' => 'Message deleted.']);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('community_message_delete_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to delete this message right now.'], 503);
        }
    }

    public static function forwardMessage(?PDO $pdo, int $messageId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($messageId < 1) { json_response(['message' => 'Invalid message.'], 422); return; }
        $d = get_json_body();
        $note = trim((string)($d['note'] ?? ''));
        if (app_mb_strlen($note) > 500) { json_response(['message' => 'Forwarding note is too long (maximum 500 characters).'], 422); return; }
        try {
            $msg = self::loadMessageForMember($pdo, $messageId, $uid);
            if (!empty($msg['deleted_at']) || trim((string)$msg['body']) === '') { json_response(['message' => 'This message can no longer be forwarded.'], 409); return; }
            $original = (string)$msg['body'];
            $body = ($note !== '' ? $note . "\n\n" : '') . $original;
            if (app_mb_strlen($body) > self::MAX_BODY) $body = app_mb_substr($body, 0, self::MAX_BODY);
            $targets = [];
            $recipientInput = is_array($d['recipient_ids'] ?? null) ? $d['recipient_ids'] : [];
            $conversationInput = is_array($d['conversation_ids'] ?? null) ? $d['conversation_ids'] : [];
            if ($recipientInput) {
                $recipients = self::validRecipients($pdo, $uid, $recipientInput);
                foreach ($recipients as $rid) $targets[] = ['type' => 'direct', 'peer' => $rid];
            }
            foreach ($conversationInput as $cid) {
                $cid = (int)$cid;
                if ($cid < 1) continue;
                try {
                    $conv = self::requireParticipant($pdo, $cid, $uid);
                    if ($conv['status'] !== 'closed') $targets[] = ['type' => 'existing', 'id' => $cid];
                } catch (Throwable $ignored) { /* skip inaccessible targets */ }
            }
            if (!$targets) { json_response(['message' => 'Select at least one member or conversation to forward to.'], 422); return; }
            $sent = 0;
            $conversationIds = [];
            foreach ($targets as $t) {
                $now = now_sql();
                $pdo->beginTransaction();
                if ($t['type'] === 'direct') {
                    $created = true;
                    $cid = self::findOrCreateDirect($pdo, $uid, (int)$t['peer'], $created);
                    $conv = self::requireParticipant($pdo, $cid, $uid);
                    if ($conv['status'] === 'closed') { $pdo->prepare("UPDATE conversations SET status='open', updated_at=? WHERE id=?")->execute([$now, $cid]); }
                } else {
                    $cid = (int)$t['id'];
                    $conv = self::requireParticipant($pdo, $cid, $uid);
                    if ($conv['status'] === 'closed') { $pdo->rollBack(); continue; }
                }
                $pdo->prepare('INSERT INTO messages (conversation_id,sender_user_id,body,is_system,created_at,forwarded_from_id) VALUES (?,?,?,0,?,?)')
                    ->execute([$cid, $uid, $body, $now, $messageId]);
                $newId = (int)$pdo->lastInsertId();
                $pdo->prepare('UPDATE conversations SET updated_at=? WHERE id=?')->execute([$now, $cid]);
                $pdo->prepare('UPDATE conversation_participants SET last_read_at=?, last_read_message_id=GREATEST(COALESCE(last_read_message_id,0), ?) WHERE conversation_id=? AND user_id=?')->execute([$now, $newId, $cid, $uid]);
                $pdo->commit();
                $conversationIds[] = $cid;
                $sent++;
                self::notify($pdo, (int)($t['peer'] ?? 0), $uid, 'community_message', 'New forwarded message from ' . $user['name'], 'Open your community inbox to read it.', '/portal/community?conversation=' . $cid);
                if ($t['type'] === 'existing') {
                    $parts = $pdo->prepare('SELECT user_id FROM conversation_participants WHERE conversation_id=? AND user_id<>?');
                    $parts->execute([$cid, $uid]);
                    foreach ($parts->fetchAll(PDO::FETCH_COLUMN) as $rid) {
                        if (!self::blockedBetween($pdo, $uid, (int)$rid)) self::notify($pdo, (int)$rid, $uid, 'community_message', 'New forwarded message from ' . $user['name'], 'Open your community inbox to read it.', '/portal/community?conversation=' . $cid);
                    }
                }
            }
            if ($sent === 0) { json_response(['message' => 'No available conversations could receive the forward.'], 409); return; }
            audit_log($pdo, $uid, 'community_message_forwarded', 'message', (string)$messageId, ['count' => $sent]);
            json_response(['ok' => true, 'forwarded' => $sent, 'conversation_ids' => array_values(array_unique($conversationIds)), 'message' => 'Message forwarded to ' . $sent . ' conversation' . ($sent === 1 ? '' : 's') . '.'], 201);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('community_message_forward_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to forward this message right now.'], 503);
        }
    }

    // ------------------------------------------------------------------ Typing / attachments

    public static function typing(?PDO $pdo, int $conversationId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($conversationId < 1) { json_response(['message' => 'Invalid conversation.'], 422); return; }
        try {
            self::requireParticipant($pdo, $conversationId, $uid);
            $pdo->prepare('INSERT INTO conversation_typing (conversation_id,user_id,updated_at) VALUES (?,?,?) ON DUPLICATE KEY UPDATE updated_at=VALUES(updated_at)')
                ->execute([$conversationId, $uid, now_sql()]);
            json_response(['ok' => true]);
        } catch (Throwable $e) {
            app_log('community_typing_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update typing state.'], 503);
        }
    }

    public static function downloadAttachment(?PDO $pdo, int $attachmentId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($attachmentId < 1) { json_response(['message' => 'Invalid attachment.'], 422); return; }
        try {
            $stmt = $pdo->prepare("SELECT a.*, m.deleted_at FROM message_attachments a
                INNER JOIN messages m ON m.id=a.message_id
                INNER JOIN conversations c ON c.id=a.conversation_id
                INNER JOIN conversation_participants cp ON cp.conversation_id=c.id AND cp.user_id=?
                WHERE a.id=? AND c.channel='member' LIMIT 1");
            $stmt->execute([$uid, $attachmentId]);
            $att = $stmt->fetch();
            if (!$att || !empty($att['deleted_at'])) { json_response(['message' => 'Attachment not found.'], 404); return; }
            $dir = realpath(self::privateAttachmentDir());
            $path = $dir ? realpath($dir . '/' . basename((string)$att['stored_name'])) : false;
            if (!$dir || !$path || !str_starts_with(str_replace('\\', '/', $path), str_replace('\\', '/', $dir) . '/') || !is_file($path)) {
                json_response(['message' => 'Attachment file is no longer available.'], 404); return;
            }
            $download = isset($_GET['download']) && (string)$_GET['download'] === '1';
            $name = str_replace(['"', "\r", "\n"], '', (string)$att['original_name']);
            if (!headers_sent()) {
                header('Content-Type: ' . (string)$att['mime_type']);
                header('Content-Length: ' . (string)filesize($path));
                header('Content-Disposition: ' . ($download ? 'attachment' : 'inline') . '; filename="' . $name . '"');
                header('X-Content-Type-Options: nosniff');
                header('Cache-Control: private, no-store, max-age=0');
            }
            readfile($path);
            exit;
        } catch (Throwable $e) {
            app_log('community_attachment_download_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load this attachment right now.'], 503);
        }
    }

    // ------------------------------------------------------------------ Reports / moderation

    public static function reportMessage(?PDO $pdo, int $messageId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($messageId < 1) { json_response(['message' => 'Invalid message.'], 422); return; }
        $d = get_json_body();
        $reason = trim((string)($d['reason'] ?? 'inappropriate'));
        if (!in_array($reason, self::REPORT_REASONS, true)) $reason = 'other';
        $details = trim((string)($d['details'] ?? ''));
        if (app_mb_strlen($details) > 1000) { json_response(['message' => 'Report details are too long.'], 422); return; }
        try {
            $msg = self::loadMessageForMember($pdo, $messageId, $uid);
            if ((int)$msg['sender_user_id'] === $uid) { json_response(['message' => 'You cannot report your own message.'], 422); return; }
            $exists = $pdo->prepare("SELECT id FROM message_reports WHERE message_id=? AND reporter_id=? AND status='open' LIMIT 1");
            $exists->execute([$messageId, $uid]);
            if ($exists->fetchColumn()) { json_response(['message' => 'You already reported this message. Our team will review it.'], 409); return; }
            $pdo->prepare("INSERT INTO message_reports (message_id,conversation_id,reporter_id,reason,details,status,created_at) VALUES (?,?,?,?,?,'open',?)")
                ->execute([$messageId, (int)$msg['conversation_id'], $uid, $reason, $details !== '' ? $details : null, now_sql()]);
            self::notifyModeration($pdo, 'Community message reported', 'A member reported a private message for moderation review.', '/admin/messages?tab=community-reports');
            audit_log($pdo, $uid, 'community_message_reported', 'message', (string)$messageId, ['reason' => $reason]);
            json_response(['ok' => true, 'message' => 'Thank you. The ministry team will review this message.'], 201);
        } catch (Throwable $e) {
            app_log('community_message_report_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to submit your report right now.'], 503);
        }
    }

    private static function requireOversight(?PDO $pdo): array {
        $user = require_auth($pdo);
        if (!self::canOversee($user)) json_response(['message' => 'Forbidden'], 403);
        self::requireSchema($pdo);
        return $user;
    }

    public static function adminReports(?PDO $pdo): void {
        self::requireOversight($pdo);
        try {
            $stmt = $pdo->query("SELECT r.id,r.message_id,r.conversation_id,r.reporter_id,r.reason,r.details,r.status,r.created_at,r.reviewed_at,
                    ru.name AS reporter_name,
                    CASE WHEN m.deleted_at IS NULL THEN m.body ELSE NULL END AS message_body,
                    CASE WHEN m.deleted_at IS NULL THEN m.sender_user_id ELSE NULL END AS message_sender_id,
                    su.name AS message_sender_name,
                    c.subject AS conversation_subject
                FROM message_reports r
                LEFT JOIN users ru ON ru.id=r.reporter_id
                LEFT JOIN messages m ON m.id=r.message_id
                LEFT JOIN users su ON su.id=m.sender_user_id
                LEFT JOIN conversations c ON c.id=r.conversation_id
                ORDER BY FIELD(r.status,'open','reviewed','dismissed'), r.id DESC LIMIT 200");
            json_response(['data' => $stmt->fetchAll()]);
        } catch (Throwable $e) {
            app_log('community_reports_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load community reports right now.'], 503);
        }
    }

    public static function adminUpdateReport(?PDO $pdo, int $reportId): void {
        $user = self::requireOversight($pdo);
        if ($reportId < 1) { json_response(['message' => 'Invalid report.'], 422); return; }
        $d = get_json_body();
        $status = trim((string)($d['status'] ?? ''));
        if (!in_array($status, ['open', 'reviewed', 'dismissed'], true)) { json_response(['message' => 'Invalid report status.'], 422); return; }
        try {
            $stmt = $pdo->prepare('UPDATE message_reports SET status=?, reviewed_at=?, reviewed_by=? WHERE id=?');
            $stmt->execute([$status, now_sql(), (int)$user['id'], $reportId]);
            if ($stmt->rowCount() === 0) {
                $exists = $pdo->prepare('SELECT id FROM message_reports WHERE id=?');
                $exists->execute([$reportId]);
                if (!$exists->fetchColumn()) { json_response(['message' => 'Report not found.'], 404); return; }
            }
            audit_log($pdo, (int)$user['id'], 'community_report_updated', 'message_report', (string)$reportId, ['status' => $status]);
            json_response(['ok' => true, 'message' => 'Report updated.']);
        } catch (Throwable $e) {
            app_log('community_report_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update this report right now.'], 503);
        }
    }
}
