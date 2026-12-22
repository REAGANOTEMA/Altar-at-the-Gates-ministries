<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../controllers/common.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/ContentController.php';
require_once __DIR__ . '/../controllers/DonationController.php';

load_env(__DIR__ . '/../../.env');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost',
    'https://altaratthegatesministries.org',
    'https://www.altaratthegatesministries.org',
];
if ($origin && (in_array($origin, $allowed, true) || str_starts_with($origin, 'http://localhost'))) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
}
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Vary: Origin');

if (request_method() === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$path = request_path();
$method = request_method();
$GLOBALS['method'] = $method;
$GLOBALS['path'] = $path;

try {
    $pdo = db();
} catch (Throwable $e) {
    // Allow health/static responses even without DB
    $pdo = null;
}

function route(string $method, string $pattern, string $path): ?array {
    $regex = '#^' . preg_replace('#\{([a-zA-Z_]+)\}#', '(?P<$1>[^/]+)', $pattern) . '$#';
    if ($method !== ($GLOBALS['method'] ?? '')) return null;
    if (preg_match($regex, $path, $m)) {
        $params = [];
        foreach ($m as $k => $v) { if (is_string($k)) $params[$k] = $v; }
        return $params ?: ['_match' => true];
    }
    return null;
}

try {
    // Health
    if ($params = route('GET', '/', $path)) json_response(['ok' => true, 'service' => 'Altar at the Gates Ministries API']);
    if ($params = route('GET', '/health', $path)) json_response(['ok' => true, 'time' => now_sql()]);

    // Auth
    if (route('POST', '/auth/register', $path)) AuthController::register($pdo);
    if (route('POST', '/auth/login', $path)) AuthController::login($pdo);
    if (route('POST', '/auth/logout', $path)) AuthController::logout($pdo);
    if (route('GET', '/auth/me', $path)) AuthController::me($pdo);
    if (route('POST', '/auth/forgot-password', $path)) AuthController::forgotPassword($pdo);

    // Public content
    if (route('GET', '/settings/public', $path)) json_response(['settings' => $pdo ? public_settings($pdo) : (require __DIR__ . '/../config/config.php')]);
    if (route('GET', '/hero-slides', $path)) ContentController::heroSlides($pdo);
    if (route('GET', '/daily-words', $path)) ContentController::dailyWords($pdo);
    if ($params = route('GET', '/daily-words/{id}', $path)) ContentController::dailyWord($pdo, (int)$params['id']);
    if (route('GET', '/events', $path)) ContentController::events($pdo);
    if ($params = route('GET', '/events/{slug}', $path)) ContentController::event($pdo, $params['slug']);
    if (route('GET', '/missions', $path)) ContentController::missions($pdo);
    if ($params = route('GET', '/missions/{slug}', $path)) ContentController::mission($pdo, $params['slug']);
    if (route('GET', '/gates/national', $path)) ContentController::nationalGates($pdo);
    if ($params = route('GET', '/gates/national/{slug}', $path)) ContentController::nationalGate($pdo, $params['slug']);
    if (route('GET', '/gates/international', $path)) ContentController::internationalGates($pdo);
    if ($params = route('GET', '/gates/international/{slug}', $path)) ContentController::internationalGate($pdo, $params['slug']);
    if (route('GET', '/leadership', $path)) ContentController::leadership($pdo);
    if (route('GET', '/testimonies', $path)) ContentController::testimonies($pdo);
    if (route('POST', '/contact', $path)) ContentController::contact($pdo);
    if (route('POST', '/prayer-requests', $path)) ContentController::prayerRequest($pdo);

    // Donations / Pesapal
    if (route('POST', '/donations/initiate', $path)) DonationController::initiate($pdo);
    if (route('GET', '/donations/callback', $path)) DonationController::callback($pdo);
    if (route('POST', '/donations/ipn', $path)) DonationController::ipn($pdo);
    if (route('GET', '/donations/status/{reference}', $path)) { /* handled below */ }
    if ($params = route('GET', '/donations/status/{reference}', $path)) DonationController::status($pdo, $params['reference']);

    // Admin (basic)
    if (route('GET', '/admin/overview', $path)) ContentController::adminOverview($pdo);
    if (route('GET', '/admin/messages', $path)) ContentController::adminMessages($pdo);
    if (route('GET', '/admin/donations', $path)) DonationController::adminList($pdo);
    if (route('GET', '/admin/users', $path)) ContentController::adminUsers($pdo);
    if (route('POST', '/admin/daily-words', $path)) ContentController::adminCreateDailyWord($pdo);
    if (route('POST', '/admin/events', $path)) ContentController::adminCreateEvent($pdo);
    if (route('POST', '/admin/settings', $path)) ContentController::adminSaveSettings($pdo);

    json_response(['message' => 'Not found', 'path' => $path], 404);
} catch (Throwable $e) {
    $code = is_int($e->getCode()) && $e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 500;
    $payload = ['message' => 'Server error'];
    $cfg = require __DIR__ . '/../config/config.php';
    if (($cfg['app_env'] ?? 'local') !== 'production') {
        $payload['debug'] = $e->getMessage();
    }
    json_response($payload, $code);
}

