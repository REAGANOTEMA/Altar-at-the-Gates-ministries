<?php
declare(strict_types=1);

$host = getenv('DB_HOST') ?: '127.0.0.1';
$port = getenv('DB_PORT') ?: '3306';
$charset = 'utf8mb4';

$websiteName = getenv('DB_WEBSITE_NAME') ?: (getenv('DB_NAME') ?: 'altaratthegate_website');
$websiteUser = getenv('DB_WEBSITE_USER') ?: (getenv('DB_USER') ?: 'root');
$websitePass = getenv('DB_WEBSITE_PASS');
if ($websitePass === false || $websitePass === null) { $websitePass = getenv('DB_PASS') ?: ''; }

$systemName = getenv('DB_SYSTEM_NAME') ?: 'altaratthegate_system';
$systemUser = getenv('DB_SYSTEM_USER') ?: $websiteUser;
$systemPass = getenv('DB_SYSTEM_PASS');
if ($systemPass === false || $systemPass === null) { $systemPass = $websitePass; }

$appUrl = rtrim(getenv('APP_URL') ?: ((isset($_SERVER['HTTP_HOST']) && $_SERVER['HTTP_HOST'] !== 'localhost' && $_SERVER['HTTP_HOST'] !== '127.0.0.1') ? ('https://' . $_SERVER['HTTP_HOST']) : 'http://localhost/Altar%20at%20the%20Gates%20ministries'), '/');
$frontendUrl = rtrim(getenv('FRONTEND_URL') ?: ((isset($_SERVER['HTTP_HOST']) && $_SERVER['HTTP_HOST'] !== 'localhost' && $_SERVER['HTTP_HOST'] !== '127.0.0.1') ? ('https://' . $_SERVER['HTTP_HOST']) : 'http://localhost:5173'), '/');

return [
    'app_name' => 'Altar at the Gates Ministries',
    'app_env' => getenv('APP_ENV') ?: 'local',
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
            'host' => $host, 'port' => $port, 'name' => $websiteName, 'user' => $websiteUser, 'pass' => (string)$websitePass, 'charset' => $charset,
        ],
        'system' => [
            'host' => $host, 'port' => $port, 'name' => $systemName, 'user' => $systemUser, 'pass' => (string)$systemPass, 'charset' => $charset,
        ],
    ],
    'jwt_secret' => getenv('APP_KEY') ?: 'change-this-secret-key',
    'pesapal' => [
        'enabled' => filter_var(getenv('PESAPAL_ENABLED') ?: 'false', FILTER_VALIDATE_BOOL),
        'env' => getenv('PESAPAL_ENV') ?: 'sandbox',
        'consumer_key' => getenv('PESAPAL_CONSUMER_KEY') ?: '',
        'consumer_secret' => getenv('PESAPAL_CONSUMER_SECRET') ?: '',
        'ipn_id' => getenv('PESAPAL_IPN_ID') ?: '',
        'callback_url' => getenv('PESAPAL_CALLBACK_URL') ?: '',
    ],
    'mail' => [
        'from_address' => getenv('MAIL_FROM_ADDRESS') ?: 'altaratthegatesministries@gmail.com',
        'from_name' => getenv('MAIL_FROM_NAME') ?: 'Altar at the Gates Ministries',
        'host' => getenv('MAIL_HOST') ?: '',
        'port' => getenv('MAIL_PORT') ?: '587',
        'user' => getenv('MAIL_USER') ?: '',
        'pass' => getenv('MAIL_PASS') ?: '',
    ],
    'ai' => [
        'provider' => getenv('AI_PROVIDER') ?: '',
        'api_key' => getenv('AI_API_KEY') ?: '',
        'model' => getenv('AI_MODEL') ?: '',
    ],
    'uploads' => [
        'path' => __DIR__ . '/../storage/uploads',
        'url' => $appUrl . '/backend/storage/uploads',
        'max_bytes' => 10 * 1024 * 1024,
    ],
];
