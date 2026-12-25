<?php
declare(strict_types=1);

function app_config(): array {
    return require __DIR__ . '/config.php';
}

function db_connect(array $db): PDO {
    $hosts = [];
    $primary = trim((string)($db['host'] ?? 'localhost'));
    if ($primary !== '') $hosts[] = $primary;
    if (strtolower($primary) === 'localhost') $hosts[] = '127.0.0.1';
    if (strtolower($primary) === '127.0.0.1') $hosts[] = 'localhost';
    $hosts = array_values(array_unique($hosts));

    $last = null;
    foreach ($hosts as $host) {
        $dsn = "mysql:host={$host};port={$db['port']};dbname={$db['name']};charset={$db['charset']}";
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_TIMEOUT => 10,
        ];
        if (defined('PDO::MYSQL_ATTR_INIT_COMMAND')) {
            $options[PDO::MYSQL_ATTR_INIT_COMMAND] = "SET NAMES {$db['charset']} COLLATE {$db['charset']}_unicode_ci";
        }
        try {
            return new PDO($dsn, $db['user'], $db['pass'], $options);
        } catch (Throwable $e) {
            $last = $e;
        }
    }
    throw $last ?: new RuntimeException('Database connection failed.');
}

function db_website(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $cfg = app_config();
    try {
        $pdo = db_connect($cfg['db']['website']);
        return $pdo;
    } catch (Throwable $e) {
        // Single-database hosting fallback.
        $alt = $cfg['db']['system'] ?? null;
        if (is_array($alt) && (($alt['name'] ?? '') !== ($cfg['db']['website']['name'] ?? ''))) {
            $pdo = db_connect($alt);
            app_log('db_website_fallback_to_system', ['error' => $e->getMessage()]);
            return $pdo;
        }
        throw $e;
    }
}

function db_system(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $cfg = app_config();
    try {
        $pdo = db_connect($cfg['db']['system']);
        return $pdo;
    } catch (Throwable $e) {
        // Single-database hosting fallback.
        $alt = $cfg['db']['website'] ?? null;
        if (is_array($alt) && (($alt['name'] ?? '') !== ($cfg['db']['system']['name'] ?? ''))) {
            $pdo = db_connect($alt);
            app_log('db_system_fallback_to_website', ['error' => $e->getMessage()]);
            return $pdo;
        }
        throw $e;
    }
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
