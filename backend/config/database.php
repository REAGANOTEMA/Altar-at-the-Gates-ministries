<?php
declare(strict_types=1);

function app_config(): array {
    return require __DIR__ . '/config.php';
}

function db_connect(array $db): PDO {
    $dsn = "mysql:host={$db['host']};port={$db['port']};dbname={$db['name']};charset={$db['charset']}";
    return new PDO($dsn, $db['user'], $db['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}

function db_website(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $cfg = app_config();
    $pdo = db_connect($cfg['db']['website']);
    return $pdo;
}

function db_system(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $cfg = app_config();
    $pdo = db_connect($cfg['db']['system']);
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
        app_log('database_health_check_failed', ['database' => $which, 'error' => $e->getMessage()]);
        return ['ok' => false, 'error' => 'Database connection unavailable'];
    }
}
