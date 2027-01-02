<?php
declare(strict_types=1);

/**
 * Temporary 24-hour Bible verse / daily word sharing ("stories").
 *
 * Every content query filters expires_at > NOW() AND deleted_at IS NULL so an
 * expired post is never visible even if cron cleanup has not run yet.
 * Cleanup permanently deletes expired posts together with reactions, comments,
 * views, reports and related notifications. Verse text is never written to logs.
 */
final class TemporaryVerseController {
    private const REACTIONS = ['amen', 'love', 'prayer', 'like', 'praise', 'encouragement'];
    private const BACKGROUNDS = ['midnight', 'gold', 'teal', 'burgundy', 'dawn', 'ivory'];
    private const REPORT_REASONS = ['inappropriate', 'offensive', 'spam', 'false_teaching', 'harassment', 'other'];
    private const ACTIVE = 'v.expires_at > NOW() AND v.deleted_at IS NULL';

    private static function requireSchema(PDO $pdo): void {
        SchemaService::ensureSystem($pdo);
        foreach (['temporary_verses', 'temporary_verse_reactions', 'temporary_verse_comments', 'temporary_verse_views', 'temporary_verse_reports'] as $table) {
            if (!self::tableExists($pdo, $table)) {
                app_log('temporary_verses_schema_missing', ['table' => $table]);
                json_response(['message' => 'Temporary verses are temporarily unavailable. Please apply the latest system database migration.'], 503);
            }
        }
    }

    private static function tableExists(PDO $pdo, string $table): bool {
        try {
            $stmt = $pdo->prepare('SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=?');
            $stmt->execute([$table]);
            return (int)$stmt->fetchColumn() > 0;
        } catch (Throwable $e) { return false; }
    }

    private static function actor(?PDO $pdo): ?array {
        $user = auth_user($pdo);
        if ($user && !empty($user['must_change_password'])) {
            // Read-only browsing is allowed, but posting actions use require_auth().
            return $user;
        }
        return $user;
    }

    private static function canModerate(?array $user): bool {
        if (!$user) return false;
        $roles = $user['roles'] ?? [];
        if (in_array('super_admin', $roles, true)) return true;
        $modRoles = class_exists('MemberMessageController') ? MemberMessageController::LEADER_ROLES : ['ministry_admin', 'communications_officer', 'prayer_coordinator', 'content_editor', 'media_manager'];
        return (bool)array_intersect($modRoles, $roles);
    }

    private static function notify(PDO $pdo, int $userId, int $excludeId, string $type, string $title, string $body, string $link): void {
        if ($userId <= 0 || $userId === $excludeId) return;
        try {
            $stmt = $pdo->prepare('INSERT INTO notifications (user_id,role_name,type,title,body,link,is_read,created_at) VALUES (?,NULL,?,?,?,?,0,?)');
            $stmt->execute([$userId, app_mb_substr($type, 0, 80), app_mb_substr($title, 0, 250), app_mb_substr($body, 0, 500), app_mb_substr($link, 0, 500), now_sql()]);
        } catch (Throwable $e) { app_log('temporary_verse_notify_failed', ['error' => get_class($e)]); }
    }

    private static function notifyModeration(PDO $pdo, string $title, string $body, string $link): void {
        $roles = ['super_admin', 'ministry_admin', 'communications_officer', 'prayer_coordinator', 'content_editor', 'media_manager'];
        try {
            $stmt = $pdo->prepare('INSERT INTO notifications (user_id,role_name,type,title,body,link,is_read,created_at) VALUES (NULL,?,?,?,?,?,0,?)');
            foreach ($roles as $role) $stmt->execute([$role, 'temporary_verse_report', app_mb_substr($title, 0, 250), app_mb_substr($body, 0, 500), app_mb_substr($link, 0, 500), now_sql()]);
        } catch (Throwable $e) { app_log('temporary_verse_notify_moderation_failed', ['error' => get_class($e)]); }
    }

    private static function activeVerse(PDO $pdo, int $id): array {
        $stmt = $pdo->prepare('SELECT v.*, u.name AS author_name, u.avatar_url AS author_avatar FROM temporary_verses v INNER JOIN users u ON u.id=v.user_id WHERE v.id=? AND ' . self::ACTIVE . ' LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) json_response(['message' => 'This verse is no longer available.'], 404);
        return $row;
    }

    private static function formatVerse(array $row, ?array $user, PDO $pdo): array {
        $id = (int)$row['id'];
        $counts = [];
        $reactStmt = $pdo->prepare('SELECT reaction_type, COUNT(*) AS total FROM temporary_verse_reactions WHERE verse_id=? GROUP BY reaction_type');
        $reactStmt->execute([$id]);
        foreach ($reactStmt->fetchAll() as $r) $counts[(string)$r['reaction_type']] = (int)$r['total'];
        $myReaction = null;
        if ($user) {
            $mine = $pdo->prepare('SELECT reaction_type FROM temporary_verse_reactions WHERE verse_id=? AND user_id=? LIMIT 1');
            $mine->execute([$id, (int)$user['id']]);
            $val = $mine->fetchColumn();
            $myReaction = $val !== false ? (string)$val : null;
        }
        $comments = $pdo->prepare('SELECT COUNT(*) FROM temporary_verse_comments WHERE verse_id=? AND deleted_at IS NULL');
        $comments->execute([$id]);
        $views = $pdo->prepare('SELECT COUNT(*) FROM temporary_verse_views WHERE verse_id=?');
        $views->execute([$id]);
        $remaining = max(0, (int)strtotime((string)$row['expires_at'] . ' UTC') - time());
        return [
            'id' => $id,
            'user_id' => (int)$row['user_id'],
            'author_name' => (string)($row['author_name'] ?? 'Member'),
            'author_avatar' => app_avatar_url($row['author_avatar'] ?? null),
            'scripture_reference' => (string)$row['scripture_reference'],
            'scripture_text' => (string)$row['scripture_text'],
            'message' => $row['message'] ?? null,
            'background_style' => (string)($row['background_style'] ?? 'midnight'),
            'created_at' => $row['created_at'],
            'expires_at' => $row['expires_at'],
            'remaining_seconds' => $remaining,
            'reactions' => $counts,
            'reaction_count' => array_sum($counts),
            'my_reaction' => $myReaction,
            'comment_count' => (int)$comments->fetchColumn(),
            'view_count' => (int)$views->fetchColumn(),
            'is_owner' => $user ? (int)$user['id'] === (int)$row['user_id'] : false,
            'can_moderate' => self::canModerate($user),
        ];
    }

    // ------------------------------------------------------------------ Cleanup

    /**
     * Permanently delete expired or removed temporary verses and all associated rows.
     * Returns counts only; never logs verse text.
     */
    public static function purgeExpired(PDO $pdo, int $limit = 500): array {
        $summary = ['verses' => 0, 'reactions' => 0, 'comments' => 0, 'views' => 0, 'reports' => 0, 'notifications' => 0];
        if (!self::tableExists($pdo, 'temporary_verses')) return $summary;
        try {
            $stmt = $pdo->prepare('SELECT id FROM temporary_verses WHERE expires_at <= NOW() OR deleted_at IS NOT NULL ORDER BY id ASC LIMIT ' . max(1, min(2000, $limit)));
            $stmt->execute();
            $ids = array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
            if (!$ids) return $summary;
            $in = implode(',', array_fill(0, count($ids), '?'));
            $pdo->beginTransaction();
            foreach (['temporary_verse_reactions' => 'reactions', 'temporary_verse_comments' => 'comments', 'temporary_verse_views' => 'views', 'temporary_verse_reports' => 'reports'] as $table => $key) {
                if (!self::tableExists($pdo, $table)) continue;
                $del = $pdo->prepare("DELETE FROM `$table` WHERE verse_id IN ($in)");
                $del->execute($ids);
                $summary[$key] = $del->rowCount();
            }
            if (self::tableExists($pdo, 'notifications')) {
                $notif = $pdo->prepare("DELETE FROM notifications WHERE type IN ('temporary_verse','temporary_verse_reaction','temporary_verse_comment','temporary_verse_report') AND (link LIKE ? OR link LIKE ?)");
                foreach ($ids as $id) {
                    $notif->execute(['%/verses?verse=' . $id, '%/verses?verse=' . $id . '&%']);
                    $summary['notifications'] += $notif->rowCount();
                }
            }
            $delVerses = $pdo->prepare("DELETE FROM temporary_verses WHERE id IN ($in)");
            $delVerses->execute($ids);
            $summary['verses'] = $delVerses->rowCount();
            $pdo->commit();
            if ($summary['verses'] > 0) app_log('temporary_verses_purged', $summary);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('temporary_verses_purge_failed', ['error' => get_class($e)]);
        }
        return $summary;
    }

    // ------------------------------------------------------------------ Feed / CRUD

    public static function feed(?PDO $pdo): void {
        if (!$pdo) { json_response(['message' => 'Temporary verses are temporarily unavailable.'], 503); return; }
        self::requireSchema($pdo);
        self::purgeExpired($pdo, 200);
        $user = self::actor($pdo);
        try {
            $limit = isset($_GET['limit']) ? max(1, min(100, (int)$_GET['limit'])) : 50;
            $stmt = $pdo->prepare('SELECT v.*, u.name AS author_name, u.avatar_url AS author_avatar
                FROM temporary_verses v INNER JOIN users u ON u.id=v.user_id
                WHERE ' . self::ACTIVE . ' ORDER BY v.created_at DESC, v.id DESC LIMIT ' . $limit);
            $stmt->execute();
            $items = [];
            foreach ($stmt->fetchAll() as $row) $items[] = self::formatVerse($row, $user, $pdo);
            json_response(['data' => $items, 'reactions' => self::REACTIONS, 'backgrounds' => self::BACKGROUNDS, 'server_time' => now_sql(), 'can_post' => (bool)$user]);
        } catch (Throwable $e) {
            app_log('temporary_verses_feed_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load shared verses right now.'], 503);
        }
    }

    public static function show(?PDO $pdo, int $id): void {
        if (!$pdo) { json_response(['message' => 'Temporary verses are temporarily unavailable.'], 503); return; }
        self::requireSchema($pdo);
        self::purgeExpired($pdo, 100);
        $user = self::actor($pdo);
        try {
            if ($id < 1) { json_response(['message' => 'Invalid verse.'], 422); return; }
            $row = self::activeVerse($pdo, $id);
            json_response(['data' => self::formatVerse($row, $user, $pdo)]);
        } catch (Throwable $e) {
            app_log('temporary_verse_show_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load this verse right now.'], 503);
        }
    }

    public static function create(?PDO $pdo): void {
        $user = require_auth($pdo);
        self::requireSchema($pdo);
        $d = get_json_body();
        $reference = trim(sanitize_string($d['scripture_reference'] ?? ''));
        $text = trim((string)($d['scripture_text'] ?? ''));
        $message = trim((string)($d['message'] ?? ''));
        $background = trim((string)($d['background_style'] ?? 'midnight'));
        if (!in_array($background, self::BACKGROUNDS, true)) $background = 'midnight';
        if (app_mb_strlen($reference) < 2 || app_mb_strlen($reference) > 120) { json_response(['message' => 'Enter a scripture reference (2-120 characters).'], 422); return; }
        if (app_mb_strlen($text) < 2 || app_mb_strlen($text) > 1500) { json_response(['message' => 'Enter the verse text (2-1500 characters).'], 422); return; }
        if (app_mb_strlen($message) > 1000) { json_response(['message' => 'Keep your encouragement message under 1000 characters.'], 422); return; }
        try {
            // Basic flood guard: max 10 active posts per user per hour.
            $rate = $pdo->prepare('SELECT COUNT(*) FROM temporary_verses WHERE user_id=? AND created_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)');
            $rate->execute([(int)$user['id']]);
            if ((int)$rate->fetchColumn() >= 10) { json_response(['message' => 'You have shared several verses in the last hour. Please try again later.'], 429); return; }

            $now = now_sql();
            $expires = (new DateTimeImmutable('now', new DateTimeZone('UTC')))->modify('+24 hours')->format('Y-m-d H:i:s');
            $stmt = $pdo->prepare('INSERT INTO temporary_verses (user_id,scripture_reference,scripture_text,message,background_style,created_at,expires_at) VALUES (?,?,?,?,?,?,?)');
            $stmt->execute([(int)$user['id'], $reference, $text, $message !== '' ? $message : null, $background, $now, $expires]);
            $id = (int)$pdo->lastInsertId();
            audit_log($pdo, (int)$user['id'], 'temporary_verse_created', 'temporary_verse', (string)$id);
            $row = self::activeVerse($pdo, $id);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Your verse is live for 24 hours.', 'data' => self::formatVerse($row, $user, $pdo)], 201);
        } catch (Throwable $e) {
            app_log('temporary_verse_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to share your verse right now. Please try again.'], 503);
        }
    }

    public static function remove(?PDO $pdo, int $id): void {
        $user = require_auth($pdo);
        self::requireSchema($pdo);
        if ($id < 1) { json_response(['message' => 'Invalid verse.'], 422); return; }
        try {
            $verse = self::activeVerse($pdo, $id);
            $isOwner = (int)$verse['user_id'] === (int)$user['id'];
            if (!$isOwner && !self::canModerate($user)) json_response(['message' => 'You can only remove your own verse.'], 403);
            $pdo->prepare('UPDATE temporary_verses SET deleted_at=?, deleted_by=?, removed_reason=? WHERE id=? AND deleted_at IS NULL')
                ->execute([now_sql(), (int)$user['id'], $isOwner ? 'owner_removed' : 'moderator_removed', $id]);
            self::purgeExpired($pdo, 50);
            audit_log($pdo, (int)$user['id'], $isOwner ? 'temporary_verse_deleted' : 'temporary_verse_moderated', 'temporary_verse', (string)$id);
            json_response(['ok' => true, 'message' => 'Verse removed.']);
        } catch (Throwable $e) {
            app_log('temporary_verse_delete_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to remove this verse right now.'], 503);
        }
    }

    // ------------------------------------------------------------------ Reactions

    public static function react(?PDO $pdo, int $id): void {
        $user = require_auth($pdo);
        self::requireSchema($pdo);
        if ($id < 1) { json_response(['message' => 'Invalid verse.'], 422); return; }
        $d = get_json_body();
        $reaction = strtolower(trim((string)($d['reaction_type'] ?? '')));
        if (!in_array($reaction, self::REACTIONS, true)) { json_response(['message' => 'Choose a valid reaction.'], 422); return; }
        try {
            $verse = self::activeVerse($pdo, $id);
            $uid = (int)$user['id'];
            $existing = $pdo->prepare('SELECT id,reaction_type FROM temporary_verse_reactions WHERE verse_id=? AND user_id=? LIMIT 1');
            $existing->execute([$id, $uid]);
            $row = $existing->fetch();
            $myReaction = $reaction;
            if ($row && (string)$row['reaction_type'] === $reaction) {
                $pdo->prepare('DELETE FROM temporary_verse_reactions WHERE id=?')->execute([(int)$row['id']]);
                $myReaction = null;
            } elseif ($row) {
                $pdo->prepare('UPDATE temporary_verse_reactions SET reaction_type=?, updated_at=? WHERE id=?')->execute([$reaction, now_sql(), (int)$row['id']]);
            } else {
                $pdo->prepare('INSERT INTO temporary_verse_reactions (verse_id,user_id,reaction_type,created_at,updated_at) VALUES (?,?,?,?,?)')->execute([$id, $uid, $reaction, now_sql(), now_sql()]);
            }
            if ($myReaction !== null && (int)$verse['user_id'] !== $uid) {
                $labels = ['amen' => 'Amen', 'love' => 'Love', 'prayer' => 'Prayer', 'like' => 'Like', 'praise' => 'Praise', 'encouragement' => 'Encouragement'];
                self::notify($pdo, (int)$verse['user_id'], $uid, 'temporary_verse_reaction', $user['name'] . ' reacted ' . ($labels[$myReaction] ?? $myReaction) . ' to your verse', 'Open your temporary verses to see who responded.', '/portal/verses?verse=' . $id);
            }
            $reactStmt = $pdo->prepare('SELECT reaction_type, COUNT(*) AS total FROM temporary_verse_reactions WHERE verse_id=? GROUP BY reaction_type');
            $reactStmt->execute([$id]);
            $counts = [];
            foreach ($reactStmt->fetchAll() as $r) $counts[(string)$r['reaction_type']] = (int)$r['total'];
            json_response(['ok' => true, 'my_reaction' => $myReaction, 'reactions' => $counts, 'reaction_count' => array_sum($counts)]);
        } catch (Throwable $e) {
            app_log('temporary_verse_react_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to save your reaction right now.'], 503);
        }
    }

    // ------------------------------------------------------------------ Comments

    public static function comments(?PDO $pdo, int $id): void {
        if (!$pdo) { json_response(['message' => 'Temporary verses are temporarily unavailable.'], 503); return; }
        self::requireSchema($pdo);
        $user = self::actor($pdo);
        try {
            if ($id < 1) { json_response(['message' => 'Invalid verse.'], 422); return; }
            $verse = self::activeVerse($pdo, $id);
            $stmt = $pdo->prepare('SELECT c.id,c.verse_id,c.user_id,c.parent_id,c.body,c.created_at,u.name AS author_name,u.avatar_url AS author_avatar
                FROM temporary_verse_comments c INNER JOIN users u ON u.id=c.user_id
                WHERE c.verse_id=? AND c.deleted_at IS NULL ORDER BY c.created_at ASC, c.id ASC LIMIT 300');
            $stmt->execute([$id]);
            $comments = [];
            foreach ($stmt->fetchAll() as $row) {
                $row['id'] = (int)$row['id'];
                $row['verse_id'] = (int)$row['verse_id'];
                $row['user_id'] = (int)$row['user_id'];
                $row['parent_id'] = $row['parent_id'] !== null ? (int)$row['parent_id'] : null;
                $row['is_owner'] = $user ? ((int)$user['id'] === (int)$row['user_id'] || self::canModerate($user)) : false;
                $row['author_avatar'] = app_avatar_url($row['author_avatar'] ?? null);
                $comments[] = $row;
            }
            json_response(['data' => $comments, 'verse_id' => $id, 'can_post' => (bool)$user, 'expires_at' => $verse['expires_at']]);
        } catch (Throwable $e) {
            app_log('temporary_verse_comments_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load comments right now.'], 503);
        }
    }

    public static function addComment(?PDO $pdo, int $id): void {
        $user = require_auth($pdo);
        self::requireSchema($pdo);
        if ($id < 1) { json_response(['message' => 'Invalid verse.'], 422); return; }
        $d = get_json_body();
        $body = trim((string)($d['body'] ?? ''));
        $parentId = isset($d['parent_id']) && $d['parent_id'] !== null && $d['parent_id'] !== '' ? (int)$d['parent_id'] : null;
        if (app_mb_strlen($body) < 1 || app_mb_strlen($body) > 1000) { json_response(['message' => 'Enter a comment between 1 and 1000 characters.'], 422); return; }
        try {
            $verse = self::activeVerse($pdo, $id);
            $parentAuthor = null;
            if ($parentId !== null) {
                $parentStmt = $pdo->prepare('SELECT id,user_id,parent_id FROM temporary_verse_comments WHERE id=? AND verse_id=? AND deleted_at IS NULL LIMIT 1');
                $parentStmt->execute([$parentId, $id]);
                $parent = $parentStmt->fetch();
                if (!$parent) { json_response(['message' => 'The comment you are replying to is no longer available.'], 404); return; }
                if ($parent['parent_id'] !== null) { json_response(['message' => 'Replies are limited to one level.'], 422); return; }
                $parentAuthor = (int)$parent['user_id'];
            }
            $now = now_sql();
            $stmt = $pdo->prepare('INSERT INTO temporary_verse_comments (verse_id,user_id,parent_id,body,created_at) VALUES (?,?,?,?,?)');
            $stmt->execute([$id, (int)$user['id'], $parentId, $body, $now]);
            $cid = (int)$pdo->lastInsertId();
            self::notify($pdo, (int)$verse['user_id'], (int)$user['id'], 'temporary_verse_comment', $user['name'] . ' commented on your verse', 'Open your temporary verses to reply.', '/portal/verses?verse=' . $id);
            if ($parentAuthor !== null && $parentAuthor !== (int)$user['id'] && $parentAuthor !== (int)$verse['user_id']) {
                self::notify($pdo, $parentAuthor, (int)$user['id'], 'temporary_verse_comment', $user['name'] . ' replied to your comment', 'Open the verse to see the reply.', '/portal/verses?verse=' . $id);
            }
            $rowStmt = $pdo->prepare('SELECT c.id,c.verse_id,c.user_id,c.parent_id,c.body,c.created_at,u.name AS author_name,u.avatar_url AS author_avatar FROM temporary_verse_comments c INNER JOIN users u ON u.id=c.user_id WHERE c.id=?');
            $rowStmt->execute([$cid]);
            $row = $rowStmt->fetch();
            $row['id'] = (int)$row['id']; $row['verse_id'] = (int)$row['verse_id']; $row['user_id'] = (int)$row['user_id'];
            $row['parent_id'] = $row['parent_id'] !== null ? (int)$row['parent_id'] : null; $row['is_owner'] = true;
            $row['author_avatar'] = app_avatar_url($row['author_avatar'] ?? null);
            json_response(['ok' => true, 'id' => $cid, 'data' => $row, 'message' => 'Comment posted.'], 201);
        } catch (Throwable $e) {
            app_log('temporary_verse_comment_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to post your comment right now.'], 503);
        }
    }

    public static function deleteComment(?PDO $pdo, int $id, int $commentId): void {
        $user = require_auth($pdo);
        self::requireSchema($pdo);
        if ($id < 1 || $commentId < 1) { json_response(['message' => 'Invalid comment.'], 422); return; }
        try {
            self::activeVerse($pdo, $id);
            $stmt = $pdo->prepare('SELECT id,user_id,parent_id FROM temporary_verse_comments WHERE id=? AND verse_id=? AND deleted_at IS NULL LIMIT 1');
            $stmt->execute([$commentId, $id]);
            $comment = $stmt->fetch();
            if (!$comment) { json_response(['message' => 'Comment not found.'], 404); return; }
            if ((int)$comment['user_id'] !== (int)$user['id'] && !self::canModerate($user)) { json_response(['message' => 'You can only delete your own comment.'], 403); return; }
            if ($comment['parent_id'] === null) {
                $pdo->prepare('DELETE FROM temporary_verse_comments WHERE verse_id=? AND parent_id=?')->execute([$id, $commentId]);
            }
            $pdo->prepare('DELETE FROM temporary_verse_comments WHERE id=?')->execute([$commentId]);
            audit_log($pdo, (int)$user['id'], 'temporary_verse_comment_deleted', 'temporary_verse_comment', (string)$commentId);
            json_response(['ok' => true, 'message' => 'Comment deleted.']);
        } catch (Throwable $e) {
            app_log('temporary_verse_comment_delete_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to delete this comment right now.'], 503);
        }
    }

    // ------------------------------------------------------------------ Views

    public static function view(?PDO $pdo, int $id): void {
        $user = require_auth($pdo);
        self::requireSchema($pdo);
        if ($id < 1) { json_response(['message' => 'Invalid verse.'], 422); return; }
        try {
            self::activeVerse($pdo, $id);
            $pdo->prepare('INSERT INTO temporary_verse_views (verse_id,user_id,viewed_at) VALUES (?,?,?) ON DUPLICATE KEY UPDATE viewed_at=viewed_at')
                ->execute([$id, (int)$user['id'], now_sql()]);
            $count = $pdo->prepare('SELECT COUNT(*) FROM temporary_verse_views WHERE verse_id=?');
            $count->execute([$id]);
            json_response(['ok' => true, 'view_count' => (int)$count->fetchColumn()]);
        } catch (Throwable $e) {
            app_log('temporary_verse_view_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to record view right now.'], 503);
        }
    }

    // ------------------------------------------------------------------ Reports / moderation

    public static function report(?PDO $pdo, int $id): void {
        $user = require_auth($pdo);
        self::requireSchema($pdo);
        if ($id < 1) { json_response(['message' => 'Invalid verse.'], 422); return; }
        $d = get_json_body();
        $reason = trim((string)($d['reason'] ?? 'inappropriate'));
        if (!in_array($reason, self::REPORT_REASONS, true)) $reason = 'other';
        $details = trim((string)($d['details'] ?? ''));
        if (app_mb_strlen($details) > 1000) { json_response(['message' => 'Report details are too long.'], 422); return; }
        try {
            $verse = self::activeVerse($pdo, $id);
            $exists = $pdo->prepare("SELECT id FROM temporary_verse_reports WHERE verse_id=? AND reporter_id=? AND status='open' LIMIT 1");
            $exists->execute([$id, (int)$user['id']]);
            if ($exists->fetchColumn()) { json_response(['message' => 'You already reported this verse. Our team will review it.'], 409); return; }
            $pdo->prepare('INSERT INTO temporary_verse_reports (verse_id,reporter_id,reason,details,status,created_at) VALUES (?,?,?,?,\'open\',?)')
                ->execute([$id, (int)$user['id'], $reason, $details !== '' ? $details : null, now_sql()]);
            self::notifyModeration($pdo, 'Temporary verse reported', 'A member reported a temporary verse for review.', '/portal/verses?moderation=1');
            audit_log($pdo, (int)$user['id'], 'temporary_verse_reported', 'temporary_verse', (string)$verse['id'], ['reason' => $reason]);
            json_response(['ok' => true, 'message' => 'Thank you. The ministry team will review this verse.'], 201);
        } catch (Throwable $e) {
            app_log('temporary_verse_report_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to submit your report right now.'], 503);
        }
    }

    public static function adminReports(?PDO $pdo): void {
        $user = require_auth($pdo);
        if (!self::canModerate($user)) json_response(['message' => 'Forbidden'], 403);
        self::requireSchema($pdo);
        self::purgeExpired($pdo, 100);
        try {
            $stmt = $pdo->query("SELECT r.id,r.verse_id,r.reporter_id,r.reason,r.details,r.status,r.created_at,r.reviewed_at,
                    ru.name AS reporter_name,
                    CASE WHEN v.id IS NULL THEN NULL ELSE v.scripture_reference END AS scripture_reference,
                    CASE WHEN v.id IS NULL THEN NULL ELSE v.scripture_text END AS scripture_text,
                    CASE WHEN v.id IS NULL THEN NULL ELSE v.message END AS message,
                    v.expires_at, v.user_id AS verse_user_id, au.name AS verse_author
                FROM temporary_verse_reports r
                LEFT JOIN users ru ON ru.id=r.reporter_id
                LEFT JOIN temporary_verses v ON v.id=r.verse_id AND v.expires_at > NOW() AND v.deleted_at IS NULL
                LEFT JOIN users au ON au.id=v.user_id
                ORDER BY FIELD(r.status,'open','reviewed','dismissed'), r.id DESC LIMIT 200");
            json_response(['data' => $stmt->fetchAll()]);
        } catch (Throwable $e) {
            app_log('temporary_verse_reports_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load reports right now.'], 503);
        }
    }

    public static function adminUpdateReport(?PDO $pdo, int $reportId): void {
        $user = require_auth($pdo);
        if (!self::canModerate($user)) json_response(['message' => 'Forbidden'], 403);
        self::requireSchema($pdo);
        if ($reportId < 1) { json_response(['message' => 'Invalid report.'], 422); return; }
        $d = get_json_body();
        $status = trim((string)($d['status'] ?? ''));
        if (!in_array($status, ['open', 'reviewed', 'dismissed'], true)) { json_response(['message' => 'Invalid report status.'], 422); return; }
        try {
            $stmt = $pdo->prepare('UPDATE temporary_verse_reports SET status=?, reviewed_at=?, reviewed_by=? WHERE id=?');
            $stmt->execute([$status, now_sql(), (int)$user['id'], $reportId]);
            if ($stmt->rowCount() === 0) {
                $exists = $pdo->prepare('SELECT id FROM temporary_verse_reports WHERE id=?');
                $exists->execute([$reportId]);
                if (!$exists->fetchColumn()) { json_response(['message' => 'Report not found.'], 404); return; }
            }
            audit_log($pdo, (int)$user['id'], 'temporary_verse_report_updated', 'temporary_verse_report', (string)$reportId, ['status' => $status]);
            json_response(['ok' => true, 'message' => 'Report updated.']);
        } catch (Throwable $e) {
            app_log('temporary_verse_report_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update this report right now.'], 503);
        }
    }
}
