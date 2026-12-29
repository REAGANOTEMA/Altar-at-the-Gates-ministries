<?php
declare(strict_types=1);

function app_config(): array {
    return require __DIR__ . '/config.php';
}

function db_connect(array $db): PDO {
    if (!extension_loaded('pdo_mysql')) {
        throw new RuntimeException('PDO MySQL is unavailable.');
    }
    foreach (['host', 'name', 'user', 'pass'] as $key) {
        if (!isset($db[$key]) || (string)$db[$key] === '') {
            throw new RuntimeException('Required database configuration is missing.');
        }
    }
    $name = (string)$db['name'];
    $port = (string)($db['port'] ?? '3306');
    $charset = (string)($db['charset'] ?? 'utf8mb4');
    $user = (string)$db['user'];
    $pass = (string)$db['pass'];

    $hosts = [];
    $primary = trim((string)$db['host']);
    $configuredHosts = [$primary];
    // Allow common local fallbacks only for local development hosts.
    $localHosts = ['localhost', '127.0.0.1', '::1'];
    if (in_array(strtolower($primary), $localHosts, true)) {
        $configuredHosts = array_merge($configuredHosts, $localHosts);
    }
    foreach ($configuredHosts as $h) {
        $h = trim((string)$h);
        if ($h !== '' && !in_array($h, $hosts, true)) $hosts[] = $h;
    }

    $last = null;
    foreach ($hosts as $host) {
        if (preg_match('/[;\\x00]/', $host . $name . $port) || !ctype_digit($port) || $charset !== 'utf8mb4') {
            throw new RuntimeException('Invalid database configuration.');
        }
        $dsn = "mysql:host={$host};port={$port};dbname={$name};charset={$charset}";
        try {
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_TIMEOUT => 8,
            ];
            if (defined('PDO::MYSQL_ATTR_INIT_COMMAND')) {
                $options[PDO::MYSQL_ATTR_INIT_COMMAND] = "SET NAMES {$charset} COLLATE {$charset}_unicode_ci";
            }
            $pdo = new PDO($dsn, $user, $pass, $options);
            $pdo->exec("SET time_zone = '+00:00'");
            return $pdo;
        } catch (Throwable $e) {
            $last = $e;
            app_log('db_connect_failed', ['host' => $host, 'db' => $name, 'user' => $user, 'code' => (string)$e->getCode()]);
        }
    }
    throw new RuntimeException('Database connection unavailable.', 0, $last);
}

function db_website(): PDO {
    static $pdo = null;
    if (!$pdo instanceof PDO) $pdo = db_connect(app_config()['db']['website']);
    return $pdo;
}

function db_system(): PDO {
    static $pdo = null;
    if (!$pdo instanceof PDO) $pdo = db_connect(app_config()['db']['system']);
    return $pdo;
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
        app_log('database_health_check_failed', ['database' => $which]);
        return ['ok' => false, 'error' => 'Database connection unavailable'];
    }
}
