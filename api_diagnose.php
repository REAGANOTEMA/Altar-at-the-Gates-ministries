<?php
// Protected server-side diagnostic endpoint.
// Usage: set DIAG_TOKEN in server environment (or .env) and call /api_diagnose.php?token=...
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Robots-Tag: noindex, nofollow');
$root = __DIR__;
$envPath = $root . '/.env';
$envProd = $root . '/.env.production';
$readEnv = function(string $p): array {
    $out = [];
    if (!is_file($p) || !is_readable($p)) return $out;
    foreach (file($p, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
        $line = trim((string)$line);
        if ($line === '' || $line[0] === '#' || strpos($line,'=')===false) continue;
        if (strpos($line, 'export ') === 0) $line = trim(substr($line, 7));
        [$k,$v] = array_map('trim', explode('=',$line,2));
        $out[$k] = trim($v, "\"'");
    }
    return $out;
};
$envFile = is_file($envProd) ? $envProd : $envPath;
$env = $readEnv($envFile);
$token = (string)(getenv('DIAG_TOKEN') ?: ($env['DIAG_TOKEN'] ?? ''));
$given = (string)($_GET['token'] ?? $_SERVER['HTTP_X_DIAG_TOKEN'] ?? '');
$remote = (string)($_SERVER['REMOTE_ADDR'] ?? '');
$isLocal = in_array($remote, ['127.0.0.1','::1'], true);
if ($token === '' || $given === '' || !hash_equals($token, $given)) {
    http_response_code(403);
    echo json_encode(['ok'=>false,'message'=>'Forbidden. Configure DIAG_TOKEN on server and pass token.']); exit;
}
$report = [
    'ok' => true,
    'time' => date('c'),
    'php_version' => PHP_VERSION,
    'sapi' => PHP_SAPI,
    'server_software' => $_SERVER['SERVER_SOFTWARE'] ?? null,
    'document_root' => $_SERVER['DOCUMENT_ROOT'] ?? null,
    'script' => __FILE__,
    'extensions' => [
        'pdo' => extension_loaded('pdo'),
        'pdo_mysql' => extension_loaded('pdo_mysql'),
        'mbstring' => extension_loaded('mbstring'),
        'curl' => extension_loaded('curl'),
        'openssl' => extension_loaded('openssl'),
        'json' => extension_loaded('json'),
        'fileinfo' => extension_loaded('fileinfo'),
    ],
    'files' => [
        'api.php' => is_file($root.'/api.php'),
        'router.php' => is_file($root.'/router.php'),
        '.htaccess' => is_file($root.'/.htaccess'),
        '.env' => is_file($envPath),
        '.env.production' => is_file($envProd),
        'backend/api/index.php' => is_file($root.'/backend/api/index.php'),
        'backend/config/bootstrap.php' => is_file($root.'/backend/config/bootstrap.php'),
        'backend/config/config.php' => is_file($root.'/backend/config/config.php'),
        'backend/config/database.php' => is_file($root.'/backend/config/database.php'),
        'index.html' => is_file($root.'/index.html'),
    ],
    'writable' => [
        'backend/logs' => is_dir($root.'/backend/logs') ? is_writable($root.'/backend/logs') : is_writable($root.'/backend'),
        'backend/storage' => is_dir($root.'/backend/storage') ? is_writable($root.'/backend/storage') : false,
        'backend/storage/uploads' => is_dir($root.'/backend/storage/uploads') ? is_writable($root.'/backend/storage/uploads') : (is_dir($root.'/backend/storage') ? is_writable($root.'/backend/storage') : false),
    ],
    'config' => [
        'app_env' => $env['APP_ENV'] ?? null,
        'app_url' => $env['APP_URL'] ?? null,
        'app_key_set' => !empty($env['APP_KEY']) && strlen((string)$env['APP_KEY']) >= 32,
        'db_host' => $env['DB_HOST'] ?? null,
        'db_port' => $env['DB_PORT'] ?? null,
    ],
    'db' => [],
    'route_check' => [
        'api_settings_public' => null,
    ],
];
$checks = [
    'website' => ['host'=>$env['DB_HOST']??'localhost','port'=>$env['DB_PORT']??'3306','name'=>$env['DB_WEBSITE_NAME']??($env['DB_NAME']??''),'user'=>$env['DB_WEBSITE_USER']??($env['DB_USER']??''),'pass'=>$env['DB_WEBSITE_PASS']??($env['DB_PASS']??'')],
    'system'  => ['host'=>$env['DB_HOST']??'localhost','port'=>$env['DB_PORT']??'3306','name'=>$env['DB_SYSTEM_NAME']??'','user'=>$env['DB_SYSTEM_USER']??($env['DB_WEBSITE_USER']??($env['DB_USER']??'')),'pass'=>$env['DB_SYSTEM_PASS']??($env['DB_WEBSITE_PASS']??($env['DB_PASS']??''))],
];
foreach ($checks as $label => $db) {
    $item = ['ok'=>false,'host'=>$db['host'],'port'=>$db['port'],'name'=>$db['name'],'user'=>$db['user'],'error'=>null,'tables_count'=>0,'tables'=>[],'missing'=>[]];
    try {
        $dsn = "mysql:host={$db['host']};port={$db['port']};dbname={$db['name']};charset=utf8mb4";
        $pdo = new PDO($dsn, (string)$db['user'], (string)$db['pass'], [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT=>8, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
        $item['ok'] = true;
        $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN) ?: [];
        $item['tables_count'] = count($tables);
        $item['tables'] = array_slice($tables, 0, 60);
        $required = $label === 'system'
            ? ['users','roles','user_roles','contact_inquiries','prayer_requests','donations','chatbot_settings','ai_conversations','ai_messages','chatbot_enquiries','ai_knowledge_base','password_resets','login_attempts','notifications','notification_reads','user_password_policy']
            : ['ministry_settings','hero_slides','daily_words','events','leadership_members','newsletter_subscribers'];
        foreach ($required as $t) { if (!in_array($t, $tables, true)) $item['missing'][] = $t; }
        $item['can_select_1'] = (int)$pdo->query('SELECT 1')->fetchColumn() === 1;
    } catch (Throwable $e) {
        $item['error'] = $e->getMessage();
    }
    $report['db'][$label] = $item;
}
echo json_encode($report, JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT);
