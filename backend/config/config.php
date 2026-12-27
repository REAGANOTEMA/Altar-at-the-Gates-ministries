<?php
declare(strict_types=1);

if (!function_exists('load_env')) {
    $bootstrap = __DIR__ . '/bootstrap.php';
    if (is_file($bootstrap)) require_once $bootstrap;
}
if (function_exists('load_env')) {
    load_env(dirname(__DIR__, 2) . '/.env');
}

$host = trim((string)(getenv('DB_HOST') ?: getenv('WEBSITE_DB_HOST') ?: getenv('SYSTEM_DB_HOST') ?: ''));
if ($host === '') $host = 'localhost';
$port = trim((string)(getenv('DB_PORT') ?: getenv('WEBSITE_DB_PORT') ?: '')) ?: '3306';
$charset = 'utf8mb4';

$websiteName = trim((string)(getenv('DB_WEBSITE_NAME') ?: getenv('WEBSITE_DB_NAME') ?: getenv('DB_NAME') ?: '')) ?: 'altaratthegate_websites';
$websiteUser = trim((string)(getenv('DB_WEBSITE_USER') ?: getenv('WEBSITE_DB_USER') ?: getenv('DB_USER') ?: '')) ?: 'altaratthegate_websites';
$websitePass = getenv('DB_WEBSITE_PASS');
if ($websitePass === false || $websitePass === null || $websitePass === '') { $websitePass = getenv('WEBSITE_DB_PASSWORD'); }
if ($websitePass === false || $websitePass === null || $websitePass === '') { $websitePass = getenv('DB_PASS') ?: ''; }
$websiteHost = trim((string)(getenv('DB_WEBSITE_HOST') ?: getenv('WEBSITE_DB_HOST') ?: '')) ?: $host;
$websitePort = trim((string)(getenv('DB_WEBSITE_PORT') ?: getenv('WEBSITE_DB_PORT') ?: '')) ?: $port;

$systemName = trim((string)(getenv('DB_SYSTEM_NAME') ?: getenv('SYSTEM_DB_NAME') ?: '')) ?: 'altaratthegate_systems';
$systemUser = trim((string)(getenv('DB_SYSTEM_USER') ?: getenv('SYSTEM_DB_USER') ?: '')) ?: 'altaratthegate_systems';
$systemPass = getenv('DB_SYSTEM_PASS');
if ($systemPass === false || $systemPass === null || $systemPass === '') { $systemPass = getenv('SYSTEM_DB_PASSWORD'); }
if ($systemPass === false || $systemPass === null || $systemPass === '') { $systemPass = (string)$websitePass; }
$systemHost = trim((string)(getenv('DB_SYSTEM_HOST') ?: getenv('SYSTEM_DB_HOST') ?: '')) ?: $host;
$systemPort = trim((string)(getenv('DB_SYSTEM_PORT') ?: getenv('SYSTEM_DB_PORT') ?: '')) ?: $port;

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$detectedHost = $_SERVER['HTTP_HOST'] ?? 'altaratthegatesministries.org';
$appUrl = rtrim((string)(getenv('APP_URL') ?: ($scheme . '://' . $detectedHost)), '/');
$frontendUrl = rtrim((string)(getenv('FRONTEND_URL') ?: $appUrl), '/');

$appEnv = getenv('APP_ENV') ?: 'production';
$appKey = (string)(getenv('APP_KEY') ?: '');

return [
    'app_name' => 'Altar at the Gates Ministries',
    'app_env' => $appEnv,
    'app_url' => $appUrl,
    'frontend_url' => $frontendUrl,
    'db' => [
        'host' => $host,
        'port' => $port,
        'charset' => $charset,
        'name' => $websiteName,
        'user' => $websiteUser,
        'pass' => $websitePass,
        'website' => [
            'host' => $websiteHost,
            'port' => $websitePort,
            'name' => $websiteName,
            'user' => $websiteUser,
            'pass' => (string)$websitePass,
            'charset' => $charset,
        ],
        'system' => [
            'host' => $systemHost,
            'port' => $systemPort,
            'name' => $systemName,
            'user' => $systemUser,
            'pass' => (string)$systemPass,
            'charset' => $charset,
        ],
    ],
    'jwt_secret' => $appKey,
    'pesapal' => [
        'enabled' => filter_var(getenv('PESAPAL_ENABLED') ?: 'false', FILTER_VALIDATE_BOOLEAN),
        'env' => getenv('PESAPAL_ENV') ?: 'sandbox',
        'consumer_key' => getenv('PESAPAL_CONSUMER_KEY') ?: '',
        'consumer_secret' => getenv('PESAPAL_CONSUMER_SECRET') ?: '',
        'ipn_id' => getenv('PESAPAL_IPN_ID') ?: '',
        'callback_url' => getenv('PESAPAL_CALLBACK_URL') ?: '',
    ],
    'mail' => [
        'from_address' => getenv('MAIL_FROM_ADDRESS') ?: 'info@altaratthegatesministries.org',
        'from_name' => getenv('MAIL_FROM_NAME') ?: 'Altar at the Gates Ministries',
        'host' => getenv('MAIL_HOST') ?: '',
        'port' => getenv('MAIL_PORT') ?: '587',
        'user' => getenv('MAIL_USER') ?: '',
        'pass' => getenv('MAIL_PASS') ?: '',
    ],
    'ai' => [
        'api_key' => getenv('OPENAI_API_KEY') ?: (getenv('AI_API_KEY') ?: ''),
        'model' => getenv('OPENAI_MODEL') ?: (getenv('AI_MODEL') ?: 'gpt-4o-mini'),
    ],
    'uploads' => [
        'path' => __DIR__ . '/../storage/uploads',
        'url' => $appUrl . '/backend/storage/uploads',
        'max_bytes' => 10 * 1024 * 1024,
    ],
];