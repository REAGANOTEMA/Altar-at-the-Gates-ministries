<?php
declare(strict_types=1);

return [
    'app_name' => 'Altar at the Gates Ministries',
    'app_env' => getenv('APP_ENV') ?: 'local',
    'app_url' => rtrim(getenv('APP_URL') ?: ((isset($_SERVER['HTTP_HOST']) && $_SERVER['HTTP_HOST'] !== 'localhost') ? ('https://' . $_SERVER['HTTP_HOST']) : 'http://localhost/Altar%20at%20the%20Gates%20ministries'), '/'),
    'frontend_url' => rtrim(getenv('FRONTEND_URL') ?: ((isset($_SERVER['HTTP_HOST']) && $_SERVER['HTTP_HOST'] !== 'localhost') ? ('https://' . $_SERVER['HTTP_HOST']) : 'http://localhost:5173'), '/'),
    'db' => [
        'host' => getenv('DB_HOST') ?: '127.0.0.1',
        'port' => getenv('DB_PORT') ?: '3306',
        'name' => getenv('DB_NAME') ?: 'altar_at_the_gates',
        'user' => getenv('DB_USER') ?: 'root',
        'pass' => getenv('DB_PASS') ?: '',
        'charset' => 'utf8mb4',
    ],
    'jwt_secret' => getenv('APP_KEY') ?: 'change-this-secret-key',
    'pesapal' => [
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
    'uploads' => [
        'path' => __DIR__ . '/../storage/uploads',
        'url' => (getenv('APP_URL') ?: 'http://localhost/Altar%20at%20the%20Gates%20ministries') . '/backend/storage/uploads',
        'max_bytes' => 10 * 1024 * 1024,
    ],
];
