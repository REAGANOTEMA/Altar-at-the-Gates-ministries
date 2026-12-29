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
// Production defaults use the confirmed hosting credentials. Environment variables
// (.env / .env.production / server env) override these without code changes.
$host = trim((string)app_env_get('DB_HOST', app_env_get('WEBSITE_DB_HOST', 'localhost')));
if ($host === '') $host = 'localhost';
$port = trim((string)app_env_get('DB_PORT', '3306')); if ($port === '') $port = '3306';
$charset = 'utf8mb4';

$websiteName = 'altaratthegate_websites';
$websiteUser = 'altaratthegate_websites';
$websitePass = 'HBUbrN4%liEErAF,';
$systemName  = 'altaratthegate_systems';
$systemUser  = 'altaratthegate_systems';
$systemPass  = '=t2c[l,CQugJe8ck';

// Allow env override for names/users/pass/host IF explicitly set (supports cPanel-prefixed names)
$wn = trim((string)app_env_get('DB_WEBSITE_NAME', app_env_get('WEBSITE_DB_NAME', ''))); if ($wn !== '') $websiteName = $wn;
$wu = trim((string)app_env_get('DB_WEBSITE_USER', app_env_get('WEBSITE_DB_USER', ''))); if ($wu !== '') $websiteUser = $wu;
$wp = (string)app_env_get('DB_WEBSITE_PASS', app_env_get('WEBSITE_DB_PASSWORD', '')); if ($wp !== '') $websitePass = $wp;
$wh = trim((string)app_env_get('DB_WEBSITE_HOST', app_env_get('WEBSITE_DB_HOST', ''))); $websiteHost = $wh !== '' ? $wh : $host;
$wpo= trim((string)app_env_get('DB_WEBSITE_PORT', '')); $websitePort = $wpo !== '' ? $wpo : $port;

$sn = trim((string)app_env_get('DB_SYSTEM_NAME', app_env_get('SYSTEM_DB_NAME', ''))); if ($sn !== '') $systemName = $sn;
$su = trim((string)app_env_get('DB_SYSTEM_USER', app_env_get('SYSTEM_DB_USER', ''))); if ($su !== '') $systemUser = $su;
$sp = (string)app_env_get('DB_SYSTEM_PASS', app_env_get('SYSTEM_DB_PASSWORD', '')); if ($sp !== '') $systemPass = $sp;
$sh = trim((string)app_env_get('DB_SYSTEM_HOST', app_env_get('SYSTEM_DB_HOST', ''))); $systemHost = $sh !== '' ? $sh : $host;
$spo= trim((string)app_env_get('DB_SYSTEM_PORT', '')); $systemPort = $spo !== '' ? $spo : $port;

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$detectedHost = $_SERVER['HTTP_HOST'] ?? 'altaratthegatesministries.org';
$appUrl = rtrim((string)app_env_get('APP_URL', $scheme . '://' . $detectedHost), '/');
$frontendUrl = rtrim((string)app_env_get('FRONTEND_URL', $appUrl), '/');
$appEnv = app_env_get('APP_ENV', 'production');
$appKey = (string)app_env_get('APP_KEY', '');

return [
    'app_name' => 'Altar at the Gates Ministries',
    'app_env' => $appEnv,
    'app_url' => $appUrl,
    'frontend_url' => $frontendUrl,
    'db' => [
        'host' => $host, 'port' => $port, 'charset' => $charset,
        'name' => $websiteName, 'user' => $websiteUser, 'pass' => $websitePass,
        'website' => [
            'host' => $websiteHost, 'port' => $websitePort, 'name' => $websiteName,
            'user' => $websiteUser, 'pass' => (string)$websitePass, 'charset' => $charset,
        ],
        'system' => [
            'host' => $systemHost, 'port' => $systemPort, 'name' => $systemName,
            'user' => $systemUser, 'pass' => (string)$systemPass, 'charset' => $charset,
        ],
    ],
    'jwt_secret' => $appKey,
    'pesapal' => [
        'enabled' => filter_var(app_env_get('PESAPAL_ENABLED', 'false'), FILTER_VALIDATE_BOOLEAN),
        'env' => app_env_get('PESAPAL_ENV', 'sandbox'),
        'consumer_key' => app_env_get('PESAPAL_CONSUMER_KEY', ''),
        'consumer_secret' => app_env_get('PESAPAL_CONSUMER_SECRET', ''),
        'ipn_id' => app_env_get('PESAPAL_IPN_ID', ''),
        'callback_url' => app_env_get('PESAPAL_CALLBACK_URL', ''),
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
        'url' => $appUrl . '/backend/storage/uploads',
        'max_bytes' => 10 * 1024 * 1024,
    ],
];