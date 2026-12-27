<?php
declare(strict_types=1);

function app_config(): array {
    return require __DIR__ . '/config.php';
}

function db_connect(array $db): PDO {
    if (!extension_loaded('pdo_mysql')) {
        throw new RuntimeException('PHP extension pdo_mysql is not enabled on this server.');
    }
    $host = trim((string)($db['host'] ?? 'localhost')) ?: 'localhost';
    $port = trim((string)($db['port'] ?? '3306')) ?: '3306';
    $name = trim((string)($db['name'] ?? ''));
    $user = (string)($db['user'] ?? '');
    $pass = (string)($db['pass'] ?? '');
    $charset = trim((string)($db['charset'] ?? 'utf8mb4')) ?: 'utf8mb4';

    $dsn = "mysql:host={$host};port={$port};dbname={$name};charset={$charset}";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 8,
    ];
    if (defined('PDO::MYSQL_ATTR_INIT_COMMAND')) {
        $options[PDO::MYSQL_ATTR_INIT_COMMAND] = "SET NAMES {$charset} COLLATE {$charset}_unicode_ci";
    }
    try {
        $pdo = new PDO($dsn, $user, $pass, $options);
        $pdo->exec("SET time_zone = '+00:00'");
        return $pdo;
    } catch (Throwable $e) {
        app_log('db_connect_failed', ['host'=>$host,'port'=>$port,'db'=>$name,'user'=>$user,'error'=>$e->getMessage()]);
        throw $e;
    }
}

function db_normalize_candidate(array $c, string $charset): ?array {
    $name = trim((string)($c['name'] ?? ''));
    $user = trim((string)($c['user'] ?? ''));
    if ($name === '' || $user === '') return null;
    return [
        'host' => trim((string)($c['host'] ?? 'localhost')) ?: 'localhost',
        'port' => trim((string)($c['port'] ?? '3306')) ?: '3306',
        'name' => $name,
        'user' => $user,
        'pass' => (string)($c['pass'] ?? ''),
        'charset' => trim((string)($c['charset'] ?? $charset)) ?: $charset,
    ];
}

function db_candidates(string $which): array {
    $cfg = app_config();
    $charset = (string)($cfg['db']['charset'] ?? 'utf8mb4');
    $primary = is_array($cfg['db'][$which] ?? null) ? $cfg['db'][$which] : [];
    $legacy = [
        'host' => $cfg['db']['host'] ?? 'localhost',
        'port' => $cfg['db']['port'] ?? '3306',
        'name' => $cfg['db']['name'] ?? '',
        'user' => $cfg['db']['user'] ?? '',
        'pass' => $cfg['db']['pass'] ?? '',
        'charset' => $charset,
    ];

    $list = [$primary];

    // Optional explicit cPanel prefix support (e.g. cpuser_dbname / cpuser_dbuser).
    $prefix = trim((string)(getenv('DB_CPANEL_PREFIX') ?: ''));
    if ($prefix !== '') {
        $prefix = rtrim($prefix, '_') . '_';
        $p = $primary;
        $pName = (string)($p['name'] ?? '');
        $pUser = (string)($p['user'] ?? '');
        if ($pName !== '' && strpos($pName, $prefix) !== 0) $p['name'] = $prefix . ltrim($pName, '_');
        if ($pUser !== '' && strpos($pUser, $prefix) !== 0) $p['user'] = $prefix . ltrim($pUser, '_');
        $list[] = $p;
    }

    // Legacy fallback only when the selected DB config is incomplete (older single-db deployments).
    $primaryNorm = db_normalize_candidate($primary, $charset);
    $legacyNorm = db_normalize_candidate($legacy, $charset);
    if (!$primaryNorm && $legacyNorm) {
        $list[] = $legacyNorm;
    }

    $seen = [];
    $out = [];
    foreach ($list as $c) {
        if (!is_array($c)) continue;
        $n = db_normalize_candidate($c, $charset);
        if (!$n) continue;
        $key = $n['host'].'|'.$n['port'].'|'.$n['name'].'|'.$n['user'].'|'.$n['pass'];
        if (isset($seen[$key])) continue;
        $seen[$key] = true;
        $out[] = $n;
    }
    return $out;
}

function db_website(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $last = null;
    foreach (db_candidates('website') as $c) {
        try { $pdo = db_connect($c); return $pdo; }
        catch (Throwable $e) { $last = $e; }
    }
    throw $last ?: new RuntimeException('Database connection failed.');
}

function db_system(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $last = null;
    foreach (db_candidates('system') as $c) {
        try { $pdo = db_connect($c); return $pdo; }
        catch (Throwable $e) { $last = $e; }
    }
    throw $last ?: new RuntimeException('Database connection failed.');
}

/** Legacy alias: website/public content DB */
function db(): PDO {
    return db_website();
}

function db_available(string $which = 'website'): array {
    try {
        $pdo = $which === 'system' ? db_system() : db_website();
        $pdo->query('SELECT 1');
        return ['ok' => true];
    } catch (Throwable $e) {
        app_log('database_health_check_failed', ['database' => $which, 'error' => $e->getMessage()]);
        return ['ok' => false, 'error' => 'Database connection unavailable'];
    }
}
