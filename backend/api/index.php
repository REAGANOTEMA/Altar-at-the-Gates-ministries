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

$websitePdo = null;
$systemPdo = null;
try { $websitePdo = db_website(); } catch (Throwable $e) { $websitePdo = null; }
try { $systemPdo = db_system(); } catch (Throwable $e) { $systemPdo = null; }
// legacy
$pdo = $websitePdo;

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
    if ($params = route('GET', '/', $path)) json_response(['ok' => true, 'service' => 'Altar at the Gates Ministries API']);
    if ($params = route('GET', '/health', $path)) json_response(['ok' => true, 'time' => now_sql(), 'db' => ['website'=>db_available('website'),'system'=>db_available('system')]]);

    // Auth (system)
    if (route('POST', '/auth/register', $path)) AuthController::register($systemPdo);
    if (route('POST', '/auth/login', $path)) AuthController::login($systemPdo);
    if (route('POST', '/auth/logout', $path)) AuthController::logout($systemPdo);
    if (route('GET', '/auth/me', $path)) AuthController::me($systemPdo);
    if (route('POST', '/auth/forgot-password', $path)) AuthController::forgotPassword($systemPdo);
    if (route('POST', '/auth/profile', $path)) AuthController::updateProfile($systemPdo);
    if (route('POST', '/auth/change-password', $path)) AuthController::changePassword($systemPdo);
    if (route('POST', '/auth/avatar', $path)) AuthController::uploadAvatar($systemPdo);

    // Public content (website)
    if (route('GET', '/settings/public', $path)) json_response(['settings' => $websitePdo ? public_settings($websitePdo) : (require __DIR__ . '/../config/config.php')]);
    if (route('GET', '/hero-slides', $path)) ContentController::heroSlides($websitePdo);
    if (route('GET', '/daily-words', $path)) ContentController::dailyWords($websitePdo);
    if ($params = route('GET', '/daily-words/{id}', $path)) ContentController::dailyWord($websitePdo, (int)$params['id']);
    if (route('GET', '/events', $path)) ContentController::events($websitePdo);
    if ($params = route('GET', '/events/{slug}', $path)) ContentController::event($websitePdo, $params['slug']);
    if (route('GET', '/missions', $path)) ContentController::missions($websitePdo);
    if ($params = route('GET', '/missions/{slug}', $path)) ContentController::mission($websitePdo, $params['slug']);
    if (route('GET', '/gates/national', $path)) ContentController::nationalGates($websitePdo);
    if ($params = route('GET', '/gates/national/{slug}', $path)) ContentController::nationalGate($websitePdo, $params['slug']);
    if (route('GET', '/gates/international', $path)) ContentController::internationalGates($websitePdo);
    if ($params = route('GET', '/gates/international/{slug}', $path)) ContentController::internationalGate($websitePdo, $params['slug']);
    if (route('GET', '/leadership', $path)) ContentController::leadership($websitePdo);
    if (route('GET', '/testimonies', $path)) ContentController::testimonies($websitePdo);

    // Forms (system)
    if (route('POST', '/contact', $path)) ContentController::contact($systemPdo);
    if (route('POST', '/prayer-requests', $path)) ContentController::prayerRequest($systemPdo);

    // Newsletter (website)
    if (route('POST', '/newsletter', $path)) ContentController::newsletter($websitePdo);

    // Donations / Pesapal (system) - DISABLED until go-live
    if (route('POST', '/donations/initiate', $path)) DonationController::initiate($systemPdo);
    if (route('GET', '/donations/callback', $path)) DonationController::callback($systemPdo);
    if (route('POST', '/donations/ipn', $path)) DonationController::ipn($systemPdo);
    if ($params = route('GET', '/donations/status/{reference}', $path)) DonationController::status($systemPdo, $params['reference']);

    // Chatbot (website knowledge + system conversation log)
    if (route('POST', '/chatbot/message', $path)) ContentController::chatbot($systemPdo, $websitePdo);

    // Engagement (daily word + events)
    if ($params = route('GET', '/daily-words/{id}/comments', $path)) ContentController::dailyWordComments($websitePdo, (int)$params['id']);
    if ($params = route('POST', '/daily-words/{id}/comments', $path)) ContentController::addDailyWordComment($websitePdo, $systemPdo, (int)$params['id']);
    if ($params = route('GET', '/daily-words/{id}/reactions', $path)) ContentController::dailyWordReactions($websitePdo, (int)$params['id']);
    if ($params = route('POST', '/daily-words/{id}/react', $path)) ContentController::reactDailyWord($websitePdo, $systemPdo, (int)$params['id']);
    if ($params = route('POST', '/daily-words/{id}/read', $path)) ContentController::markDailyWordRead($websitePdo, $systemPdo, (int)$params['id']);
    if ($params = route('GET', '/events/{id}/comments', $path)) ContentController::eventComments($websitePdo, (int)$params['id']);
    if ($params = route('POST', '/events/{id}/comments', $path)) ContentController::addEventComment($websitePdo, $systemPdo, (int)$params['id']);

    // Admin (mixed)
    if (route('GET', '/admin/overview', $path)) ContentController::adminOverview($systemPdo, $websitePdo);
    if (route('GET', '/admin/messages', $path)) ContentController::adminMessages($systemPdo);
    if (route('GET', '/admin/prayer-requests', $path)) ContentController::adminPrayerRequests($systemPdo);
    if (route('GET', '/admin/donations', $path)) DonationController::adminList($systemPdo);
    if (route('GET', '/admin/users', $path)) ContentController::adminUsers($systemPdo);
    if (route('POST', '/admin/daily-words', $path)) ContentController::adminCreateDailyWord($websitePdo, $systemPdo);
    if (route('POST', '/admin/events', $path)) ContentController::adminCreateEvent($websitePdo, $systemPdo);
    if (route('POST', '/admin/settings', $path)) ContentController::adminSaveSettings($websitePdo, $systemPdo);
    if (route('GET', '/admin/notifications', $path)) ContentController::notifications($systemPdo);

    // Member
    if (route('GET', '/member/overview', $path)) ContentController::memberOverview($systemPdo, $websitePdo);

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
