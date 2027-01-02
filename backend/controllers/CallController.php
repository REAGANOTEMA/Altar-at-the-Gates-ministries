<?php
declare(strict_types=1);

/**
 * Live audio/video call metadata and authenticated WebRTC signaling.
 *
 * This controller NEVER accepts, records, uploads or stores call audio/video,
 * camera frames or microphone recordings. call_sessions stores only caller,
 * recipient, type, timestamps and status. call_signals stores short-lived SDP
 * and ICE candidates only and is purged when a call ends or expires.
 *
 * Signaling uses authenticated HTTPS polling so it works on shared hosting
 * without persistent WebSocket infrastructure. Media flows peer-to-peer over
 * WebRTC (DTLS-SRTP); a TURN relay may be configured via environment variables
 * when strict NATs require it.
 */
final class CallController {
    private const RING_TIMEOUT_SECONDS = 45;
    private const MAX_CALL_SECONDS = 4 * 3600;
    private const SIGNAL_TYPES = ['offer', 'answer', 'ice'];
    private const MAX_SIGNAL_BYTES = 65536;

    private static function requireSchema(PDO $pdo): void {
        SchemaService::ensureSystem($pdo);
        foreach (['call_sessions', 'call_signals'] as $table) {
            try {
                $stmt = $pdo->prepare('SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=?');
                $stmt->execute([$table]);
                if ((int)$stmt->fetchColumn() === 0) {
                    app_log('calls_schema_missing', ['table' => $table]);
                    json_response(['message' => 'Calling is temporarily unavailable. Please apply the latest system database migration.'], 503);
                }
            } catch (Throwable $e) {
                json_response(['message' => 'Calling is temporarily unavailable.'], 503);
            }
        }
    }

    private static function blockedBetween(PDO $pdo, int $a, int $b): bool {
        try {
            $stmt = $pdo->prepare('SELECT COUNT(*) FROM member_blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)');
            $stmt->execute([$a, $b, $b, $a]);
            return (int)$stmt->fetchColumn() > 0;
        } catch (Throwable $e) { return false; }
    }

    private static function notify(PDO $pdo, int $userId, string $type, string $title, string $body, string $link): void {
        try {
            $pdo->prepare('INSERT INTO notifications (user_id,role_name,type,title,body,link,is_read,created_at) VALUES (?,NULL,?,?,?,?,0,?)')
                ->execute([$userId, app_mb_substr($type, 0, 80), app_mb_substr($title, 0, 250), app_mb_substr($body, 0, 500), app_mb_substr($link, 0, 500), now_sql()]);
        } catch (Throwable $e) { app_log('call_notify_failed', ['error' => get_class($e)]); }
    }

    private static function formatCall(array $row, int $me): array {
        $peerId = (int)$row['caller_id'] === $me ? (int)$row['recipient_id'] : (int)$row['caller_id'];
        return [
            'id' => (int)$row['id'],
            'caller_id' => (int)$row['caller_id'],
            'recipient_id' => (int)$row['recipient_id'],
            'peer_id' => $peerId,
            'peer_name' => (string)($row['peer_name'] ?? 'Member'),
            'peer_avatar' => app_avatar_url($row['peer_avatar'] ?? null),
            'call_type' => (string)$row['call_type'],
            'status' => (string)$row['status'],
            'is_caller' => (int)$row['caller_id'] === $me,
            'created_at' => $row['created_at'],
            'accepted_at' => $row['accepted_at'] ?? null,
            'ended_at' => $row['ended_at'] ?? null,
            'end_reason' => $row['end_reason'] ?? null,
        ];
    }

    private static function loadCall(PDO $pdo, int $callId, int $me): array {
        $stmt = $pdo->prepare('SELECT c.*, CASE WHEN c.caller_id=? THEN ru.name ELSE cu.name END AS peer_name,
                CASE WHEN c.caller_id=? THEN ru.avatar_url ELSE cu.avatar_url END AS peer_avatar
            FROM call_sessions c
            INNER JOIN users cu ON cu.id=c.caller_id
            INNER JOIN users ru ON ru.id=c.recipient_id
            WHERE c.id=? AND (c.caller_id=? OR c.recipient_id=?) LIMIT 1');
        $stmt->execute([$me, $me, $callId, $me, $me]);
        $row = $stmt->fetch();
        if (!$row) json_response(['message' => 'Call not found.'], 404);
        return $row;
    }

    private static function endCall(PDO $pdo, int $callId, string $status, string $reason): void {
        $pdo->prepare('UPDATE call_sessions SET status=?, ended_at=?, end_reason=? WHERE id=? AND ended_at IS NULL')->execute([$status, now_sql(), $reason, $callId]);
        $pdo->prepare('DELETE FROM call_signals WHERE call_id=?')->execute([$callId]);
    }

    /** Mark stale ringing/accepted calls as missed/ended and purge aged signaling rows. */
    public static function cleanupStale(PDO $pdo): array {
        $summary = ['missed' => 0, 'ended' => 0, 'signals' => 0, 'calls_deleted' => 0];
        try {
            $stmt = $pdo->prepare("UPDATE call_sessions SET status='missed', ended_at=?, end_reason='ring_timeout' WHERE status='ringing' AND created_at < DATE_SUB(NOW(), INTERVAL " . self::RING_TIMEOUT_SECONDS . ' SECOND)');
            $stmt->execute([now_sql()]);
            $summary['missed'] = $stmt->rowCount();
            $stmt = $pdo->prepare("UPDATE call_sessions SET status='ended', ended_at=?, end_reason='connection_timeout' WHERE status='accepted' AND COALESCE(accepted_at,created_at) < DATE_SUB(NOW(), INTERVAL " . self::MAX_CALL_SECONDS . ' SECOND)');
            $stmt->execute([now_sql()]);
            $summary['ended'] = $stmt->rowCount();
            $del = $pdo->prepare("DELETE s FROM call_signals s INNER JOIN call_sessions c ON c.id=s.call_id WHERE c.ended_at IS NOT NULL AND c.ended_at < DATE_SUB(NOW(), INTERVAL 2 MINUTE)");
            $del->execute();
            $summary['signals'] += $del->rowCount();
            $del = $pdo->prepare('DELETE FROM call_signals WHERE created_at < DATE_SUB(NOW(), INTERVAL 10 MINUTE)');
            $del->execute();
            $summary['signals'] += $del->rowCount();
            $del = $pdo->prepare("DELETE FROM call_sessions WHERE ended_at IS NOT NULL AND ended_at < DATE_SUB(NOW(), INTERVAL 30 DAY)");
            $del->execute();
            $summary['calls_deleted'] = $del->rowCount();
        } catch (Throwable $e) { app_log('call_cleanup_failed', ['error' => get_class($e)]); }
        return $summary;
    }

    // ------------------------------------------------------------------ Endpoints

    public static function config(?PDO $pdo): void {
        require_auth($pdo);
        $stunRaw = trim((string)app_env_get('CALL_STUN_URLS', 'stun:stun.l.google.com:19302'));
        $stunUrls = array_values(array_filter(array_map('trim', explode(',', $stunRaw))));
        $iceServers = [];
        foreach ($stunUrls as $url) {
            if (preg_match('#^stuns?:#i', $url)) $iceServers[] = ['urls' => $url];
        }
        $turnUrl = trim((string)app_env_get('CALL_TURN_URL', ''));
        $turnUser = trim((string)app_env_get('CALL_TURN_USERNAME', ''));
        $turnCredential = trim((string)app_env_get('CALL_TURN_CREDENTIAL', ''));
        if ($turnUrl !== '' && $turnCredential !== '') {
            $ice = ['urls' => $turnUrl];
            if ($turnUser !== '') $ice['username'] = $turnUser;
            $ice['credential'] = $turnCredential;
            $iceServers[] = $ice;
        }
        json_response([
            'ice_servers' => $iceServers,
            'ice_transport_policy' => filter_var(app_env_get('CALL_FORCE_RELAY', 'false'), FILTER_VALIDATE_BOOLEAN) ? 'relay' : 'all',
            'poll_interval_ms' => 1000,
            'ring_timeout_seconds' => self::RING_TIMEOUT_SECONDS,
            'turn_configured' => $turnUrl !== '' && $turnCredential !== '',
            'recording_enabled' => false,
            'notice' => 'Calls are live peer-to-peer audio/video only. No call audio, video, frames or recordings are stored.',
        ]);
    }

    public static function active(?PDO $pdo): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        self::cleanupStale($pdo);
        try {
            $sql = 'SELECT c.*, CASE WHEN c.caller_id=? THEN ru.name ELSE cu.name END AS peer_name,
                    CASE WHEN c.caller_id=? THEN ru.avatar_url ELSE cu.avatar_url END AS peer_avatar
                FROM call_sessions c
                INNER JOIN users cu ON cu.id=c.caller_id
                INNER JOIN users ru ON ru.id=c.recipient_id
                WHERE (c.caller_id=? OR c.recipient_id=?) AND c.status IN (\'ringing\',\'accepted\')
                ORDER BY c.id DESC LIMIT 10';
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$uid, $uid, $uid, $uid]);
            $rows = $stmt->fetchAll();
            $incoming = [];
            $active = [];
            foreach ($rows as $row) {
                $formatted = self::formatCall($row, $uid);
                $active[] = $formatted;
                if ($formatted['recipient_id'] === $uid && $formatted['status'] === 'ringing') $incoming[] = $formatted;
            }
            json_response(['incoming' => $incoming, 'active' => $active, 'server_time' => now_sql(), 'ring_timeout_seconds' => self::RING_TIMEOUT_SECONDS]);
        } catch (Throwable $e) {
            app_log('calls_active_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to check calls right now.'], 503);
        }
    }

    public static function initiate(?PDO $pdo): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        self::cleanupStale($pdo);
        $d = get_json_body();
        $recipientId = (int)($d['recipient_id'] ?? 0);
        $callType = strtolower(trim((string)($d['call_type'] ?? 'audio')));
        if (!in_array($callType, ['audio', 'video'], true)) { json_response(['message' => 'Select audio or video call.'], 422); return; }
        if ($recipientId < 1 || $recipientId === $uid) { json_response(['message' => 'Select a valid person to call.'], 422); return; }
        try {
            $recipient = $pdo->prepare("SELECT id,name FROM users WHERE id=? AND status='active' LIMIT 1");
            $recipient->execute([$recipientId]);
            $peer = $recipient->fetch();
            if (!$peer) { json_response(['message' => 'This member is not available for calls.'], 404); return; }
            if (self::blockedBetween($pdo, $uid, $recipientId)) { json_response(['message' => 'Calling is unavailable for this contact.', 'code' => 'blocked'], 403); return; }
            $busy = $pdo->prepare("SELECT id FROM call_sessions WHERE (caller_id IN (?,?) OR recipient_id IN (?,?)) AND status IN ('ringing','accepted') LIMIT 1");
            $busy->execute([$uid, $recipientId, $uid, $recipientId]);
            if ($busy->fetchColumn()) { json_response(['message' => $peer['name'] . ' is currently on another call. Please try again shortly.', 'code' => 'busy'], 409); return; }
            $now = now_sql();
            $pdo->prepare("INSERT INTO call_sessions (caller_id,recipient_id,call_type,status,created_at) VALUES (?,?,?,'ringing',?)")
                ->execute([$uid, $recipientId, $callType, $now]);
            $callId = (int)$pdo->lastInsertId();
            self::notify($pdo, $recipientId, 'call_incoming', 'Incoming ' . $callType . ' call from ' . $user['name'], 'Open the calls screen to accept or decline.', '/portal/calls?call=' . $callId);
            audit_log($pdo, $uid, 'call_initiated', 'call_session', (string)$callId, ['call_type' => $callType]);
            $row = self::loadCall($pdo, $callId, $uid);
            json_response(['ok' => true, 'id' => $callId, 'call' => self::formatCall($row, $uid)], 201);
        } catch (Throwable $e) {
            app_log('call_initiate_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to start the call right now.'], 503);
        }
    }

    public static function show(?PDO $pdo, int $callId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($callId < 1) { json_response(['message' => 'Invalid call.'], 422); return; }
        try {
            self::cleanupStale($pdo);
            $row = self::loadCall($pdo, $callId, $uid);
            json_response(['call' => self::formatCall($row, $uid), 'server_time' => now_sql()]);
        } catch (Throwable $e) {
            app_log('call_show_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load this call right now.'], 503);
        }
    }

    public static function accept(?PDO $pdo, int $callId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($callId < 1) { json_response(['message' => 'Invalid call.'], 422); return; }
        try {
            self::cleanupStale($pdo);
            $row = self::loadCall($pdo, $callId, $uid);
            if ((int)$row['recipient_id'] !== $uid) { json_response(['message' => 'Only the recipient can accept this call.'], 403); return; }
            if ($row['status'] !== 'ringing') {
                $code = in_array($row['status'], ['missed', 'cancelled', 'rejected'], true) ? 409 : 409;
                json_response(['message' => $row['status'] === 'missed' ? 'This call was missed.' : 'This call is no longer ringing.', 'code' => $row['status']], $code); return;
            }
            $pdo->prepare("UPDATE call_sessions SET status='accepted', accepted_at=? WHERE id=? AND status='ringing'")->execute([now_sql(), $callId]);
            self::notify($pdo, (int)$row['caller_id'], 'call_accepted', $user['name'] . ' accepted your call', 'Your call is connecting.', '/portal/calls?call=' . $callId);
            audit_log($pdo, $uid, 'call_accepted', 'call_session', (string)$callId);
            $fresh = self::loadCall($pdo, $callId, $uid);
            json_response(['ok' => true, 'call' => self::formatCall($fresh, $uid)]);
        } catch (Throwable $e) {
            app_log('call_accept_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to accept this call right now.'], 503);
        }
    }

    public static function reject(?PDO $pdo, int $callId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($callId < 1) { json_response(['message' => 'Invalid call.'], 422); return; }
        try {
            $row = self::loadCall($pdo, $callId, $uid);
            if ((int)$row['recipient_id'] !== $uid) { json_response(['message' => 'Only the recipient can decline this call.'], 403); return; }
            if ($row['status'] !== 'ringing') { json_response(['message' => 'This call is no longer ringing.'], 409); return; }
            self::endCall($pdo, $callId, 'rejected', 'declined');
            self::notify($pdo, (int)$row['caller_id'], 'call_rejected', $user['name'] . ' declined your call', 'The call was declined.', '/portal/calls');
            audit_log($pdo, $uid, 'call_rejected', 'call_session', (string)$callId);
            json_response(['ok' => true, 'message' => 'Call declined.']);
        } catch (Throwable $e) {
            app_log('call_reject_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to decline this call right now.'], 503);
        }
    }

    public static function end(?PDO $pdo, int $callId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($callId < 1) { json_response(['message' => 'Invalid call.'], 422); return; }
        try {
            $row = self::loadCall($pdo, $callId, $uid);
            if ($row['ended_at'] !== null || !in_array($row['status'], ['ringing', 'accepted'], true)) {
                json_response(['ok' => true, 'message' => 'Call already ended.', 'status' => $row['status']]);
                return;
            }
            if ($row['status'] === 'ringing' && (int)$row['caller_id'] === $uid) {
                self::endCall($pdo, $callId, 'cancelled', 'cancelled');
            } else {
                self::endCall($pdo, $callId, 'ended', 'ended_by_user');
            }
            $peerId = (int)$row['caller_id'] === $uid ? (int)$row['recipient_id'] : (int)$row['caller_id'];
            self::notify($pdo, $peerId, 'call_ended', 'Call ended', 'The call with ' . $user['name'] . ' has ended.', '/portal/calls');
            audit_log($pdo, $uid, 'call_ended', 'call_session', (string)$callId, ['status' => $row['status']]);
            json_response(['ok' => true, 'message' => 'Call ended.']);
        } catch (Throwable $e) {
            app_log('call_end_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to end this call right now.'], 503);
        }
    }

    public static function signal(?PDO $pdo, int $callId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($callId < 1) { json_response(['message' => 'Invalid call.'], 422); return; }
        $d = get_json_body();
        $type = strtolower(trim((string)($d['signal_type'] ?? '')));
        if (!in_array($type, self::SIGNAL_TYPES, true)) { json_response(['message' => 'Invalid signal type.'], 422); return; }
        $payload = $d['payload'] ?? null;
        if (!is_array($payload)) { json_response(['message' => 'Invalid signal payload.'], 422); return; }
        $encoded = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($encoded === false || strlen($encoded) > self::MAX_SIGNAL_BYTES) { json_response(['message' => 'Signal payload is too large.'], 422); return; }
        try {
            $row = self::loadCall($pdo, $callId, $uid);
            if ($row['status'] !== 'accepted') { json_response(['message' => 'Signaling is only available for accepted calls.'], 409); return; }
            $recipientId = (int)$row['caller_id'] === $uid ? (int)$row['recipient_id'] : (int)$row['caller_id'];
            $pdo->prepare('INSERT INTO call_signals (call_id,sender_id,recipient_id,signal_type,payload,created_at) VALUES (?,?,?,?,?,?)')
                ->execute([$callId, $uid, $recipientId, $type, $encoded, now_sql()]);
            $sid = (int)$pdo->lastInsertId();
            json_response(['ok' => true, 'id' => $sid], 201);
        } catch (Throwable $e) {
            app_log('call_signal_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to deliver call signal right now.'], 503);
        }
    }

    public static function signals(?PDO $pdo, int $callId): void {
        $user = require_auth($pdo);
        $uid = (int)$user['id'];
        self::requireSchema($pdo);
        if ($callId < 1) { json_response(['message' => 'Invalid call.'], 422); return; }
        try {
            $row = self::loadCall($pdo, $callId, $uid);
            $after = isset($_GET['after']) ? max(0, (int)$_GET['after']) : 0;
            if ($row['status'] !== 'accepted') {
                json_response(['data' => [], 'last_id' => $after, 'call_status' => $row['status']]);
                return;
            }
            $stmt = $pdo->prepare('SELECT id,signal_type,payload,created_at FROM call_signals WHERE call_id=? AND recipient_id=? AND id>? ORDER BY id ASC LIMIT 100');
            $stmt->execute([$callId, $uid, $after]);
            $items = [];
            $lastId = $after;
            foreach ($stmt->fetchAll() as $sig) {
                $decoded = json_decode((string)$sig['payload'], true);
                $items[] = ['id' => (int)$sig['id'], 'signal_type' => $sig['signal_type'], 'payload' => is_array($decoded) ? $decoded : [], 'created_at' => $sig['created_at']];
                $lastId = max($lastId, (int)$sig['id']);
            }
            json_response(['data' => $items, 'last_id' => $lastId, 'call_status' => $row['status'], 'call' => self::formatCall($row, $uid)]);
        } catch (Throwable $e) {
            app_log('call_signals_poll_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to check call signals right now.'], 503);
        }
    }
}
