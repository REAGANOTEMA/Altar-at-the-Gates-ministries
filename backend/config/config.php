<?php
declare(strict_types=1);
if (!function_exists('load_env')) { $bootstrap = __DIR__ . '/bootstrap.php'; if (is_file($bootstrap)) require_once $bootstrap; }
if (function_exists('load_env')) { load_env(dirname(__DIR__, 2) . '/.env'); }
if (!function_exists('app_env_get')) {
    function app_env_get(string $key, $default = ''): string {
        $v = getenv($key); if ($v !== false && $v !== '') return (string)$v;
        if (isset($_ENV[$key]) && $_ENV[$key] !== '') return (string)$_ENV[$key];
        if (isset($_SERVER[$key]) && $_SERVER[$key] !== '') return (string)$_SERVER[$key];
        return (string)$default;
    }
}

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$detectedHost = $_SERVER['HTTP_HOST'] ?? 'altaratthegatesministries.org';
$hostName = strtolower(preg_replace('/:\d+$/', '', (string)$detectedHost) ?: (string)$detectedHost);
$rawEnv = strtolower(trim((string)app_env_get('APP_ENV', '')));
$isLocalHost = $hostName === '' || in_array($hostName, ['localhost', '127.0.0.1', '::1'], true)
    || str_ends_with($hostName, '.local') || str_ends_with($hostName, '.test');
$isDevelopment = $rawEnv === 'development' || $rawEnv === 'local' || ($rawEnv === '' && $isLocalHost);
$appEnv = $isDevelopment ? 'development' : 'production';
$appDebug = !$isDevelopment && filter_var(app_env_get('APP_DEBUG', 'false'), FILTER_VALIDATE_BOOLEAN)
    ? true : ($isDevelopment && filter_var(app_env_get('APP_DEBUG', 'true'), FILTER_VALIDATE_BOOLEAN));

$appUrl = rtrim((string)app_env_get('APP_URL', $scheme . '://' . $detectedHost), '/');
$frontendUrl = rtrim((string)app_env_get('FRONTEND_URL', $appUrl), '/');
$apiBaseUrl = rtrim((string)app_env_get('API_BASE_URL', $appUrl . '/api'), '/');
$appKey = (string)app_env_get('APP_KEY', '');
$charset = strtolower(trim((string)app_env_get('DB_CHARSET', 'utf8mb4')));
if ($charset !== 'utf8mb4') $charset = 'utf8mb4';

$host = trim((string)app_env_get('DB_HOST', app_env_get('DB_DATABASE_HOST', '')));
$port = trim((string)app_env_get('DB_PORT', '3306'));
$socket = trim((string)app_env_get('DB_SOCKET', ''));
if ($host === '' && $socket === '') $host = 'localhost';
if ($port === '') $port = '3306';

$prefix = trim((string)app_env_get('DB_CPANEL_PREFIX', ''));
$websiteName = $isDevelopment ? 'altaratthegate_website' : $prefix . 'altaratthegate_websites';
$websiteUser = $isDevelopment ? 'root' : $prefix . 'altaratthegate_websites';
$websitePass = $isDevelopment ? '' : 'HBUbrN4%liEErAF,';
$systemName  = $isDevelopment ? 'altaratthegate_system' : $prefix . 'altaratthegate_systems';
$systemUser  = $isDevelopment ? 'root' : $prefix . 'altaratthegate_systems';
$systemPass  = $isDevelopment ? '' : '=t2c[l,CQugJe8ck';

$wn = trim((string)app_env_get('DB_WEBSITE_NAME', app_env_get('WEBSITE_DB_NAME', app_env_get('DB_NAME', ''))));
if ($wn !== '') $websiteName = $wn;
$wu = trim((string)app_env_get('DB_WEBSITE_USER', app_env_get('WEBSITE_DB_USER', app_env_get('DB_USER', ''))));
if ($wu !== '') $websiteUser = $wu;
$wp = (string)app_env_get('DB_WEBSITE_PASS', app_env_get('WEBSITE_DB_PASSWORD', app_env_get('DB_PASSWORD', app_env_get('DB_PASS', ''))));
if ($wp !== '') $websitePass = $wp;
$wh = trim((string)app_env_get('DB_WEBSITE_HOST', app_env_get('WEBSITE_DB_HOST', '')));
$websiteHost = $wh !== '' ? $wh : $host;
$wpo = trim((string)app_env_get('DB_WEBSITE_PORT', app_env_get('WEBSITE_DB_PORT', '')));
$websitePort = $wpo !== '' ? $wpo : $port;
$wso = trim((string)app_env_get('DB_WEBSITE_SOCKET', ''));
$websiteSocket = $wso !== '' ? $wso : $socket;

$sn = trim((string)app_env_get('DB_SYSTEM_NAME', app_env_get('SYSTEM_DB_NAME', '')));
if ($sn !== '') $systemName = $sn;
$su = trim((string)app_env_get('DB_SYSTEM_USER', app_env_get('SYSTEM_DB_USER', '')));
if ($su !== '') $systemUser = $su;
$sp = (string)app_env_get('DB_SYSTEM_PASS', app_env_get('SYSTEM_DB_PASSWORD', ''));
if ($sp !== '') $systemPass = $sp;
$sh = trim((string)app_env_get('DB_SYSTEM_HOST', app_env_get('SYSTEM_DB_HOST', '')));
$systemHost = $sh !== '' ? $sh : $host;
$spo = trim((string)app_env_get('DB_SYSTEM_PORT', app_env_get('SYSTEM_DB_PORT', '')));
$systemPort = $spo !== '' ? $spo : $port;
$sso = trim((string)app_env_get('DB_SYSTEM_SOCKET', ''));
$systemSocket = $sso !== '' ? $sso : $socket;

return [
    'app_name' => 'Altar at the Gates Ministries',
    'app_env' => $appEnv,
    'app_debug' => $appDebug,
    'app_url' => $appUrl,
    'frontend_url' => $frontendUrl,
    'api_base_url' => $apiBaseUrl,
    'db' => [
        'host' => $host, 'port' => $port, 'socket' => $socket, 'charset' => $charset,
        'name' => $websiteName, 'user' => $websiteUser, 'pass' => $websitePass,
        'website' => [
            'host' => $websiteHost, 'port' => $websitePort, 'socket' => $websiteSocket,
            'name' => $websiteName, 'user' => $websiteUser, 'pass' => (string)$websitePass,
            'charset' => $charset,
        ],
        'system' => [
            'host' => $systemHost, 'port' => $systemPort, 'socket' => $systemSocket,
            'name' => $systemName, 'user' => $systemUser, 'pass' => (string)$systemPass,
            'charset' => $charset,
        ],
    ],
    'jwt_secret' => $appKey,
    'diagnostics_token' => (string)app_env_get('DIAG_TOKEN', ''),
    'pesapal' => [
        'enabled' => filter_var(app_env_get('PESAPAL_ENABLED', 'false'), FILTER_VALIDATE_BOOLEAN),
        'env' => app_env_get('PESAPAL_ENV', 'sandbox'),
        'consumer_key' => app_env_get('PESAPAL_CONSUMER_KEY', ''),
        'consumer_secret' => app_env_get('PESAPAL_CONSUMER_SECRET', ''),
        'ipn_id' => app_env_get('PESAPAL_IPN_ID', ''),
        'callback_url' => app_env_get('PESAPAL_CALLBACK_URL', $apiBaseUrl . '/donations/callback'),
    ],
    'mail' => [
        'from_address' => app_env_get('MAIL_FROM_ADDRESS', 'info@altaratthegatesministries.org'),
        'from_name' => app_env_get('MAIL_FROM_NAME', 'Altar at the Gates Ministries'),
        'host' => app_env_get('MAIL_HOST', ''),
        'port' => app_env_get('MAIL_PORT', '587'),
        'user' => app_env_get('MAIL_USER', ''),
        'pass' => app_env_get('MAIL_PASS', ''),
    ],
    'ai' => [
        'api_key' => app_env_get('OPENAI_API_KEY', app_env_get('AI_API_KEY', '')),
        'model' => app_env_get('OPENAI_MODEL', app_env_get('AI_MODEL', 'gpt-4o-mini')),
    ],
    'uploads' => [
        'path' => __DIR__ . '/../storage/uploads',
        'url' => rtrim((string)app_env_get('UPLOADS_URL', $appUrl . '/backend/storage/uploads'), '/'),
        'max_bytes' => 10 * 1024 * 1024,
    ],
];
