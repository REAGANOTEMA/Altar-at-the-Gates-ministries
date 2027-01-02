<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../services/SchemaService.php';

function app_uploads_config(): array {
    static $cfg = null;
    if ($cfg === null) {
        $all = app_config();
        $cfg = is_array($all['uploads'] ?? null) ? $all['uploads'] : [];
    }
    return $cfg;
}

function app_uploads_base_dir(): string {
    $cfg = app_uploads_config();
    return rtrim((string)($cfg['path'] ?? (__DIR__ . '/../storage/uploads')), '/\\');
}

function app_upload_public_url(string $relative): string {
    $cfg = app_uploads_config();
    $base = rtrim((string)($cfg['url'] ?? '/backend/storage/uploads'), '/');
    return $base . '/' . ltrim(str_replace('\\', '/', $relative), '/');
}

/**
 * Resolve a stored avatar path to a file that actually exists, so legacy or
 * stale database values degrade to the initials fallback instead of a 404.
 */
function app_avatar_url(?string $url): ?string {
    $url = trim((string)$url);
    if ($url === '') return null;
    $path = (string)(parse_url($url, PHP_URL_PATH) ?? '');
    if ($path === '' && !preg_match('#^https?://#i', $url)) $path = $url;
    $relative = null;
    foreach (['/backend/storage/uploads/', '/storage/uploads/', '/uploads/'] as $prefix) {
        $pos = strpos($path, $prefix);
        if ($pos !== false) { $relative = rawurldecode(substr($path, $pos + strlen($prefix))); break; }
    }
    if ($relative === null) {
        if (preg_match('#^https?://#i', $url)) {
            $host = strtolower((string)(parse_url($url, PHP_URL_HOST) ?? ''));
            $appHost = strtolower((string)(parse_url((string)(app_config()['app_url'] ?? ''), PHP_URL_HOST) ?? ''));
            if ($host !== '' && $appHost !== '' && $host === $appHost) return null;
            return $url;
        }
        if (str_starts_with($url, '/')) return null;
        $relative = rawurldecode(ltrim($url, './'));
    }
    if ($relative === '' || str_contains($relative, '..')) return null;
    $relative = ltrim(str_replace('\\', '/', $relative), '/');
    if (!preg_match('/\.(jpe?g|png|webp|gif)$/i', $relative)) return null;
    $baseDir = app_uploads_base_dir();
    $rootDir = dirname(__DIR__, 2);
    $baseName = basename($relative);
    $candidates = [];
    if (str_starts_with($relative, 'avatars/')) {
        $candidates[] = [$baseDir . '/' . $relative, $relative];
        $candidates[] = [$rootDir . '/uploads/' . $relative, '/uploads/' . $relative];
        $candidates[] = [$baseDir . '/' . $baseName, $baseName];
        $candidates[] = [$rootDir . '/uploads/' . $baseName, '/uploads/' . $baseName];
    } else {
        $candidates[] = [$baseDir . '/' . $relative, $relative];
        $candidates[] = [$baseDir . '/avatars/' . $baseName, 'avatars/' . $baseName];
        $candidates[] = [$rootDir . '/uploads/' . $relative, '/uploads/' . $relative];
        $candidates[] = [$rootDir . '/uploads/avatars/' . $baseName, '/uploads/avatars/' . $baseName];
    }
    foreach ($candidates as [$file, $publicRel]) {
        if (is_file($file)) {
            return str_starts_with($publicRel, '/uploads/') ? $publicRel : app_upload_public_url($publicRel);
        }
    }
    return null;
}

function public_settings(?PDO $pdo): array {
    $defaults = [
        'ministry_name' => 'Altar at the Gates Ministries Uganda',
        'tagline' => 'Restoring Godly Altars. Redeeming Gates. Transforming Nations.',
        'email' => 'info@altaratthegatesministries.org',
        'phone_primary' => '+256 787 427 243',
        'phone_secondary' => '+256 752 205 423',
        'address' => 'P.O. Box 134366, Kampala, Uganda, East Africa',
        'headquarters' => 'Source of the River Nile, Jinja, Uganda',
        'youtube_url' => 'https://www.youtube.com/@AltarAttheGatesMinistries',
        'facebook_url' => '',
        'instagram_url' => '',
        'x_url' => '',
        'verse_ref' => 'Isaiah 19:19',
        'verse_text' => 'In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.',
    ];
    if (!$pdo) return $defaults;
    try {
        $rows = $pdo->query("SELECT setting_key, setting_value FROM ministry_settings")->fetchAll();
        foreach ($rows as $r) {
            $k = $r['setting_key'] ?? ($r['key'] ?? null);
            $v = $r['setting_value'] ?? ($r['value'] ?? null);
            if ($k !== null) $defaults[$k] = $v;
        }
    } catch (Throwable $e) {
        try {
            $rows = $pdo->query("SELECT `key`, `value` FROM ministry_settings")->fetchAll();
            foreach ($rows as $r) $defaults[$r['key']] = $r['value'];
        } catch (Throwable $e2) { /* table may not exist yet */ }
    }
    return $defaults;
}

function list_table(PDO $pdo, string $table, string $order = 'id DESC', int $limit = 100): array {
    $allowed = ['hero_slides','daily_words','events','missions','national_gates','international_gates','leadership_members','testimonies','donations','contact_inquiries','prayer_requests','users','notifications','member_profiles','audit_logs','ministry_settings','newsletter_subscribers'];
    if (!in_array($table, $allowed, true)) return [];
    $stmt = $pdo->query("SELECT * FROM `$table` ORDER BY $order LIMIT " . max(1, min(200, $limit)));
    return $stmt->fetchAll();
}

function table_columns(PDO $pdo, string $table): array {
    static $cache = [];
    $key = spl_object_hash($pdo) . ':' . $table;
    if (isset($cache[$key])) return $cache[$key];
    try {
        $stmt = $pdo->prepare("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?");
        $stmt->execute([$table]);
        $cols = array_map(function($r){ return $r['COLUMN_NAME']; }, $stmt->fetchAll());
    } catch (Throwable $e) { $cols = []; }
    $cache[$key] = $cols;
    return $cols;
}

function has_col(PDO $pdo, string $table, string $col): bool {
    return in_array($col, table_columns($pdo, $table), true);
}

function db_ok(?PDO $pdo): bool { return $pdo instanceof PDO; }
