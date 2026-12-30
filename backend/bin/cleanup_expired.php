<?php
declare(strict_types=1);

/**
 * Shared-hosting friendly maintenance task. Run from cron every 5-15 minutes:
 *   php /path/to/backend/bin/cleanup_expired.php
 *
 * 1. Permanently deletes temporary verses after exactly 24 hours together with
 *    their reactions, comments, views, reports and related notifications.
 * 2. Marks stale ringing calls as missed, ends timed-out calls and purges
 *    short-lived WebRTC signaling rows. It never touches call media because no
 *    call media is ever recorded or stored.
 * 3. Removes orphaned private message attachment files not referenced in DB.
 * 4. Rotates oversized application logs (keeps one previous copy).
 *
 * No verse text, message body or call media is written to logs.
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'CLI only' . PHP_EOL;
    exit(1);
}

$root = realpath(dirname(__DIR__, 2));
if ($root === false) { fwrite(STDERR, "Cannot resolve project root\n"); exit(1); }
require_once $root . '/backend/config/bootstrap.php';
require_once $root . '/backend/config/database.php';
require_once $root . '/backend/middleware/auth.php';
require_once $root . '/backend/controllers/common.php';
require_once $root . '/backend/controllers/MemberMessageController.php';
require_once $root . '/backend/controllers/TemporaryVerseController.php';
require_once $root . '/backend/controllers/CallController.php';
load_env($root . '/.env');

$out = ['time' => now_sql(), 'verses' => [], 'calls' => [], 'orphan_attachments' => 0, 'logs_rotated' => []];

try {
    $pdo = db_system();
    $out['verses'] = TemporaryVerseController::purgeExpired($pdo, 1000);
    $out['calls'] = CallController::cleanupStale($pdo);

    // Remove orphaned attachment files older than 24h that have no DB record.
    $attDir = $root . '/backend/storage/private/messages';
    if (is_dir($attDir)) {
        try {
            $knownStmt = $pdo->query('SELECT stored_name FROM message_attachments');
            $known = array_flip(array_map('strval', $knownStmt->fetchAll(PDO::FETCH_COLUMN)));
            foreach (glob($attDir . '/msg_*') ?: [] as $file) {
                if (!is_file($file)) continue;
                $name = basename($file);
                if (!isset($known[$name]) && filemtime($file) < time() - 86400) {
                    if (@unlink($file)) $out['orphan_attachments']++;
                }
            }
        } catch (Throwable $e) { app_log('cleanup_attachment_orphans_failed', ['error' => get_class($e)]); }
    }
} catch (Throwable $e) {
    app_log('cleanup_database_failed', ['error' => get_class($e)]);
    $out['error'] = 'Database cleanup failed (see private application log).';
}

// Log rotation: keep application logs bounded on limited shared hosting.
$maxBytes = 5 * 1024 * 1024;
$logFiles = [__DIR__ . '/../logs/app.log', __DIR__ . '/../logs/php_fatal.log'];
$privateDir = app_private_dir();
if ($privateDir !== null) $logFiles[] = $privateDir . '/app.log';
foreach (array_unique($logFiles) as $log) {
    if (!is_file($log)) continue;
    $size = @filesize($log);
    if ($size !== false && $size > $maxBytes) {
        $previous = $log . '.1';
        if (is_file($previous)) @unlink($previous);
        if (@rename($log, $previous)) $out['logs_rotated'][] = basename($log);
    }
}

echo json_encode($out, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . PHP_EOL;
exit(0);
