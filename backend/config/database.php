<?php
declare(strict_types=1);

function app_config(): array {
    return require __DIR__ . '/config.php';
}

function db_connect(array $db): PDO {
    if (!extension_loaded('pdo_mysql')) {
        throw new RuntimeException('PHP extension pdo_mysql is not enabled on this server.');
    }
    $hosts = [];
    $primary = trim((string)($db['host'] ?? 'localhost'));
    if ($primary !== '') $hosts[] = $primary;
    if (strtolower($primary) === 'localhost') $hosts[] = '127.0.0.1';
    if (strtolower($primary) === '127.0.0.1') $hosts[] = 'localhost';
    $hosts = array_values(array_unique($hosts));

    $port = (string)($db['port'] ?? '3306');
    $name = (string)($db['name'] ?? '');
    $user = (string)($db['user'] ?? '');
    $pass = (string)($db['pass'] ?? '');
    $charset = (string)($db['charset'] ?? 'utf8mb4');
    $last = null;
    foreach ($hosts as $host) {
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
            $last = $e;
            app_log('db_connect_failed', ['host'=>$host,'port'=>$port,'db'=>$name,'user'=>$user,'error'=>$e->getMessage()]);
        }
    }
    throw $last ?: new RuntimeException('Database connection failed.');
}

function db_candidates(string $which): array {
    $cfg = app_config();
    $primary = $cfg['db'][$which] ?? [];
    $other = $cfg['db'][$which === 'system' ? 'website' : 'system'] ?? [];
    $legacy = ['host'=>$cfg['db']['host'] ?? 'localhost','port'=>$cfg['db']['port'] ?? '3306','name'=>$cfg['db']['name'] ?? '','user'=>$cfg['db']['user'] ?? '','pass'=>$cfg['db']['pass'] ?? '','charset'=>$cfg['db']['charset'] ?? 'utf8mb4'];
    $list = [$primary, $other, $legacy];

    // cPanel common patterns: prefixed DB/user names (e.g. cpuser_dbname / cpuser_dbuser).
    $prefix = trim((string)(getenv('DB_CPANEL_PREFIX') ?: ''));
    if ($prefix !== '') $prefix = rtrim($prefix, '_') . '_';
    $name = (string)($primary['name'] ?? '');
    $user = (string)($primary['user'] ?? '');
    $guessedPrefixes = [];
    if ($prefix !== '') $guessedPrefixes[] = $prefix;
    // If configured user looks like "prefix_name", reuse that prefix.
    if ($user !== '' && strpos($user, '_') !== false) {
        $guessedPrefixes[] = substr($user, 0, strpos($user, '_') + 1);
    }
    foreach (array_values(array_unique($guessedPrefixes)) as $pfx) {
        foreach ([$primary, $other] as $base) {
            if (!is_array($base) || empty($base['name'])) continue;
            $m = $base;
            if ($name !== '' && strpos((string)$base['name'], $pfx) !== 0) $m['name'] = $pfx . ltrim((string)$base['name'], '_');
            if ($user !== '' && strpos((string)$base['user'], $pfx) !== 0) $m['user'] = $pfx . ltrim((string)$base['user'], '_');
            $list[] = $m;
            // Some hosts use prefixed DB name but shared user.
            $m2 = $base; $m2['name'] = $m['name']; $list[] = $m2;
        }
    }
    // Try same user creds against both DB names.
    if (is_array($other) && !empty($primary['name'])) {
        $m = $primary; $m['user'] = $other['user'] ?? $m['user']; $m['pass'] = $other['pass'] ?? $m['pass']; $list[] = $m;
    }
    if (is_array($primary) && !empty($other['name'])) {
        $m = $other; $m['user'] = $primary['user'] ?? $m['user']; $m['pass'] = $primary['pass'] ?? $m['pass']; $list[] = $m;
    }
    $seen = []; $out = [];
    foreach ($list as $c) {
        if (!is_array($c) || empty($c['name'])) continue;
        $key = ($c['host']??'').'|'.($c['port']??'').'|'.($c['name']??'').'|'.($c['user']??'').'|'.($c['pass']??'');
        if (isset($seen[$key])) continue; $seen[$key] = true;
        $out[] = $c;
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
