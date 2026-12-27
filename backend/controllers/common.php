<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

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
