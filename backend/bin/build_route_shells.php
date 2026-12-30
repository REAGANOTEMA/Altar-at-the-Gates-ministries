<?php
declare(strict_types=1);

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

$force = in_array('--force', $argv, true);
$templateFile = $root . '/about/index.html';
if (!is_file($templateFile)) { fwrite(STDERR, "Shell template not found: about/index.html\n"); exit(1); }
$template = (string)file_get_contents($templateFile);

try {
    $pdo = db_website();
    $routes = ['gates', 'ministry'];
    foreach ($pdo->query('SELECT id FROM daily_words ORDER BY id')->fetchAll(PDO::FETCH_COLUMN) as $id) {
        $routes[] = 'daily-word/' . (int)$id;
    }
    $slugRoutes = [
        'events' => 'events',
        'national_gates' => 'gates/national',
        'international_gates' => 'gates/international',
        'missions' => 'ministry/missions',
    ];
    foreach ($slugRoutes as $table => $prefix) {
        foreach ($pdo->query("SELECT slug FROM `{$table}`")->fetchAll(PDO::FETCH_COLUMN) as $slug) {
            $slug = trim((string)$slug);
            if ($slug !== '' && preg_match('/^[A-Za-z0-9._-]+$/', $slug)) $routes[] = $prefix . '/' . $slug;
        }
    }
} catch (Throwable $e) {
    fwrite(STDERR, "Database unavailable; set the environment file first.\n");
    exit(1);
}

$written = 0;
$skipped = 0;
foreach (array_unique($routes) as $route) {
    $dir = $root . '/' . $route;
    $target = $dir . '/index.html';
    if (!$force && is_file($target)) { $skipped++; continue; }
    if (!is_dir($dir) && !@mkdir($dir, 0775, true)) { fwrite(STDERR, "Cannot create {$dir}\n"); continue; }
    if (@file_put_contents($target, $template) === false) { fwrite(STDERR, "Cannot write {$target}\n"); continue; }
    $written++;
}
echo "Route shells: {$written} written, {$skipped} already present (" . count(array_unique($routes)) . " routes).\n";
