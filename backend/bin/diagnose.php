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

$findings = [];
$add = function (string $status, string $check, string $detail): void {
    global $findings;
    $findings[] = [$status, $check, $detail];
};

$url = null;
$args = array_slice($argv, 1);
for ($i = 0; $i < count($args); $i++) {
    $arg = $args[$i];
    $name = $arg;
    $val = null;
    if (str_contains($arg, '=')) { [$name, $val] = explode('=', $arg, 2); }
    if (($name === '--url' || $name === '--env') && ($val === null || $val === '') && isset($args[$i + 1]) && !str_starts_with($args[$i + 1], '--')) {
        $val = $args[++$i];
    }
    if ($name === '--url' && $val !== null && $val !== '') $url = rtrim((string)$val, '/');
    if ($name === '--env' && $val !== null && $val !== '') { @putenv('APP_ENV=' . $val); $_ENV['APP_ENV'] = $val; $_SERVER['APP_ENV'] = $val; }
}

$add('PASS', 'PHP CLI', PHP_VERSION . ' (' . PHP_SAPI . ')');
$requiredExt = ['pdo', 'pdo_mysql', 'mbstring', 'json', 'openssl', 'curl'];
foreach ($requiredExt as $ext) {
    $add(extension_loaded($ext) ? 'PASS' : 'FAIL', 'extension:' . $ext, extension_loaded($ext) ? 'loaded' : 'missing');
}

try {
    $cfg = app_config();
} catch (Throwable $e) {
    $add('FAIL', 'config', 'Could not load configuration: ' . get_class($e));
    $cfg = null;
}

if ($cfg !== null) {
    $envFile = env_file_loaded();
    $add($envFile !== null ? 'PASS' : 'FAIL', 'config:env_file',
        $envFile !== null ? 'loaded ' . $envFile : 'no environment file loaded; APP_KEY and production DB credentials are missing');
    $add('PASS', 'config:app_env', (string)$cfg['app_env']);
    $add($cfg['app_debug'] ? 'WARNING' : 'PASS', 'config:app_debug', $cfg['app_debug'] ? 'enabled' : 'disabled');
    $add(strlen((string)$cfg['jwt_secret']) >= 32 ? 'PASS' : 'ACTION REQUIRED',
        'config:app_key', strlen((string)$cfg['jwt_secret']) >= 32 ? 'configured (>=32 chars)' : 'missing or too short; sign-in disabled');
    $add(trim((string)$cfg['api_base_url']) !== '' ? 'PASS' : 'WARNING', 'config:api_base_url', (string)$cfg['api_base_url']);
    $add((string)$cfg['db']['charset'] === 'utf8mb4' ? 'PASS' : 'WARNING', 'config:db_charset', (string)$cfg['db']['charset']);

    $requiredTables = [
        'website' => ['ministry_settings', 'hero_slides', 'daily_words', 'events', 'leadership_members', 'newsletter_subscribers'],
        'system'  => ['users', 'roles', 'user_roles', 'contact_inquiries', 'prayer_requests', 'donations',
                      'chatbot_settings', 'chatbot_rate_limits', 'chatbot_usage', 'ai_conversations',
                      'ai_messages', 'chatbot_enquiries', 'ai_knowledge_base', 'password_resets',
                      'member_profiles', 'login_attempts', 'notifications', 'notification_reads', 'user_password_policy'],
    ];
    $requiredColumns = [
        'website' => [
            'ministry_settings' => ['setting_key', 'setting_value'],
            'hero_slides' => ['id', 'title', 'is_active'],
            'daily_words' => ['id', 'title', 'status'],
            'events' => ['id', 'slug', 'title', 'is_published'],
            'leadership_members' => ['id', 'name', 'is_published'],
            'newsletter_subscribers' => ['id', 'email', 'status'],
        ],
        'system' => [
            'users' => ['id', 'name', 'email', 'password_hash', 'status'],
            'roles' => ['id', 'name'],
            'user_roles' => ['user_id', 'role_id'],
            'login_attempts' => ['identifier', 'ip_address', 'attempted_at', 'successful'],
            'notifications' => ['id', 'user_id', 'title', 'is_read'],
            'notification_reads' => ['notification_id', 'user_id'],
            'user_password_policy' => ['user_id', 'must_change_password'],
            'contact_inquiries' => ['id', 'status'],
            'prayer_requests' => ['id', 'status'],
            'donations' => ['id', 'status'],
        ],
    ];
    foreach (['website', 'system'] as $which) {
        try {
            $pdo = $which === 'system' ? db_system() : db_website();
            $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN) ?: [];
            $missing = array_values(array_diff($requiredTables[$which], $tables));
            $add('PASS', 'db:' . $which . ':connect', 'connected; database=' . (string)$cfg['db'][$which]['name'] . '; tables=' . count($tables));
            $add($missing === [] ? 'PASS' : 'ACTION REQUIRED', 'db:' . $which . ':tables',
                $missing === [] ? 'all required tables present' : 'missing: ' . implode(', ', $missing));
            $colProblems = [];
            foreach ($requiredColumns[$which] as $table => $cols) {
                if (!in_array($table, $tables, true)) continue;
                $stmt = $pdo->prepare('SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?');
                $stmt->execute([$table]);
                $present = array_map('strval', $stmt->fetchAll(PDO::FETCH_COLUMN));
                $missCols = array_values(array_diff($cols, $present));
                if ($missCols !== []) $colProblems[] = $table . ':' . implode('|', $missCols);
            }
            $add($colProblems === [] ? 'PASS' : 'ACTION REQUIRED', 'db:' . $which . ':columns',
                $colProblems === [] ? 'required columns present' : 'missing columns: ' . implode(', ', $colProblems));
            $add((int)$pdo->query('SELECT 1')->fetchColumn() === 1 ? 'PASS' : 'FAIL', 'db:' . $which . ':select1', 'query ok');
        } catch (Throwable $e) {
            $code = is_numeric($e->getCode()) ? (string)$e->getCode() : 'driver';
            $add('FAIL', 'db:' . $which . ':connect', 'connection failed (code ' . $code . '); check private log');
        }
    }
}

$private = app_private_dir();
$add($private !== null ? 'PASS' : 'WARNING', 'logging:private_dir',
    $private !== null ? 'logs write outside web root' : 'using fallback/syslog');
$publicLog = realpath($root . '/backend/logs/app.log');
$docRoot = realpath((string)($_SERVER['DOCUMENT_ROOT'] ?? ''));
if ($publicLog !== false && $docRoot !== false && str_starts_with($publicLog, $docRoot . DIRECTORY_SEPARATOR)) {
    $add('ACTION REQUIRED', 'logging:public_exposure', 'backend/logs/app.log is inside web root; remove or deny web access');
} else {
    $add('PASS', 'logging:public_exposure', 'no web-accessible app.log detected');
}

$add(is_file($root . '/.htaccess') ? 'PASS' : 'ACTION REQUIRED', 'hosting:.htaccess',
    is_file($root . '/.htaccess') ? 'file present (must be uploaded and honored by server)' : '.htaccess missing');
foreach (['api_diagnose.php', 'php_probe.php', '_t.php'] as $script) {
    $content = is_file($root . '/' . $script) ? (string)@file_get_contents($root . '/' . $script) : '';
    $disabled = str_contains($content, "http_response_code(404)") || str_contains($content, "http_response_code(403)");
    $add($disabled ? 'PASS' : 'ACTION REQUIRED', 'security:' . $script, $disabled ? 'disabled' : 'still exposes diagnostics or test output');
}

if (function_exists('apache_get_modules')) {
    $mods = apache_get_modules();
    $add(in_array('mod_rewrite', $mods, true) ? 'PASS' : 'ACTION REQUIRED',
        'hosting:mod_rewrite', in_array('mod_rewrite', $mods, true) ? 'enabled' : 'disabled');
}

if ($url !== null && function_exists('curl_init')) {
    $probe = function (string $path, bool $follow = false) use ($url): array {
        $ch = curl_init($url . $path);
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => $follow,
            CURLOPT_MAXREDIRS => 3, CURLOPT_TIMEOUT => 15, CURLOPT_HTTPHEADER => ['Accept: application/json, text/html, */*']]);
        $body = (string)curl_exec($ch);
        $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $ctype = (string)curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
        curl_close($ch);
        return [$status, $ctype, $body];
    };

    // Functional routes reachable without server rewrite support.
    foreach (['/api.php/health', '/api.php?__api_route=/settings/public', '/about', '/login', '/daily-word/1'] as $path) {
        [$status, $ctype, $body] = $probe($path, true);
        $ok = $status === 200 && !str_contains($body, 'Index of /');
        $add($ok ? 'PASS' : 'ACTION REQUIRED', 'probe:' . $path,
            'HTTP ' . $status . ' ' . $ctype . ($ok ? '' : ' (expected 200, no directory index)'));
    }

    // These need .htaccess rewrites; the frontend falls back to query-routed API + static shells.
    [$status] = $probe('/api/health');
    $add($status === 200 ? 'PASS' : 'WARNING', 'probe:api_rewrite',
        $status === 200 ? '/api/* rewrite active' : 'HTTP ' . $status . ' - host is not applying .htaccess rewrites; upload .htaccess and enable AllowOverride/mod_rewrite for full SPA routing');
    [$status] = $probe('/api_diagnose.php');
    $add(in_array($status, [403, 404], true) ? 'PASS' : 'ACTION REQUIRED', 'probe:disabled_scripts', 'HTTP ' . $status);

    // Sensitive files must never be downloadable/publicly listable.
    $deniedPaths = [
        '/.env.production', '/.env',
        '/database/website/altaratthegate_websites.sql', '/database/system/altaratthegate_systems.sql',
        '/website/installation.sql', '/docs/FINAL_REPAIR_REPORT.md', '/backend/logs/app.log',
    ];
    foreach ($deniedPaths as $path) {
        [$status, $ctype] = $probe($path);
        $ok = in_array($status, [403, 404], true);
        $add($ok ? 'PASS' : 'ACTION REQUIRED', 'exposure:' . $path, 'HTTP ' . $status . ($ok ? '' : ' - file is publicly reachable'));
    }
    [$status, , $body] = $probe('/backend/config/config.php');
    $leaked = $status === 200 && str_contains($body, '<?php');
    $add($leaked ? 'ACTION REQUIRED' : 'PASS', 'exposure:/backend/config/config.php', $leaked ? 'PHP source is downloadable' : 'HTTP ' . $status . ' (source not exposed)');
    foreach (['/imgs/', '/assets/', '/backend/', '/database/', '/docs/'] as $dir) {
        [$status, , $body] = $probe($dir);
        $listed = str_contains($body, 'Index of /') || str_contains($body, 'autoindex');
        $add($listed ? 'ACTION REQUIRED' : 'PASS', 'autoindex:' . $dir, $listed ? 'directory listing is enabled publicly' : 'HTTP ' . $status);
    }
}

$order = ['FAIL' => 0, 'ACTION REQUIRED' => 1, 'WARNING' => 2, 'PASS' => 3];
usort($findings, fn(array $a, array $b): int => ($order[$a[0]] ?? 9) <=> ($order[$b[0]] ?? 9) ?: strcmp($a[1], $b[1]));

echo "Altar at the Gates Ministries - Diagnostics\n";
echo "Project: {$root}\n";
echo "Time: " . date('c') . "\n\n";
foreach ($findings as [$status, $check, $detail]) {
    echo sprintf("%-16s %-34s %s\n", $status, $check, $detail);
}
$blocking = count(array_filter($findings, fn(array $f): bool => in_array($f[0], ['FAIL', 'ACTION REQUIRED'], true)));
echo "\nSummary: " . count($findings) . ' checks, ' . $blocking . " blocking/action items.\n";
exit($blocking > 0 ? 1 : 0);
