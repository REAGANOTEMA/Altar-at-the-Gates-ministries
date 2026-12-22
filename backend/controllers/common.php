<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';

function public_settings(PDO $pdo): array {
    $defaults = [
        'ministry_name' => 'Altar at the Gates Ministries Uganda',
        'tagline' => 'Restoring Godly Altars. Redeeming Gates. Transforming Nations.',
        'email' => 'altaratthegatesministries@gmail.com',
        'phone_primary' => '+256 787 427 243',
        'phone_secondary' => '+256 752 205 423',
        'address' => 'P.O. Box 134366, Kampala, Uganda, East Africa',
        'headquarters' => 'Source of the River Nile, Jinja, Uganda',
    ];
    try {
        $rows = $pdo->query("SELECT `key`, `value` FROM ministry_settings")->fetchAll();
        foreach ($rows as $r) $defaults[$r['key']] = $r['value'];
    } catch (Throwable $e) { /* table may not exist yet */ }
    return $defaults;
}

function list_table(PDO $pdo, string $table, string $order = 'id DESC', int $limit = 100): array {
    $allowed = ['hero_slides','daily_words','events','missions','national_gates','international_gates','leadership_members','testimonies','donations','contact_inquiries','prayer_requests','users','notifications'];
    if (!in_array($table, $allowed, true)) return [];
    $stmt = $pdo->query("SELECT * FROM `$table` ORDER BY $order LIMIT " . max(1, min(200, $limit)));
    return $stmt->fetchAll();
}
