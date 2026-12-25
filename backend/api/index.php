<?php
declare(strict_types=1);

ob_start();

require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../middleware/auth.php';
require_once __DIR__ . '/../controllers/common.php';
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/ContentController.php';
require_once __DIR__ . '/../controllers/DonationController.php';
require_once __DIR__ . '/../services/OpenAIResponsesClient.php';
require_once __DIR__ . '/../controllers/ChatbotController.php';
require_once __DIR__ . '/../controllers/AdminUserController.php';

load_env(__DIR__ . '/../../.env');

register_shutdown_function(static function (): void {
    $err = error_get_last();
    if ($err && in_array($err['type'] ?? 0, [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        while (ob_get_level() > 0) { @ob_end_clean(); }
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['message' => 'Server error. Please try again or contact support.'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
});

function send_cors_headers(): void {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $appUrl = app_config()['app_url'] ?? '';
    $frontend = app_config()['frontend_url'] ?? '';
    $allowed = array_filter([
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost',
        'http://127.0.0.1',
        $appUrl,
        $frontend,
        'https://altaratthegatesministries.org',
        'https://www.altaratthegatesministries.org',
    ]);
    $isAllowed = false;
    if ($origin) {
        $originParts = parse_url($origin) ?: [];
        $originHost = strtolower((string)($originParts['host'] ?? ''));
        $originScheme = strtolower((string)($originParts['scheme'] ?? ''));
        $originPort = isset($originParts['port']) ? (int)$originParts['port'] : ($originScheme === 'https' ? 443 : 80);
        $originNormalized = $originScheme . '://' . $originHost . ($originPort ? ':' . $originPort : '');
        foreach ($allowed as $a) {
            $aParts = parse_url((string)$a) ?: [];
            $aHost = strtolower((string)($aParts['host'] ?? ''));
            $aScheme = strtolower((string)($aParts['scheme'] ?? $originScheme));
            $aPort = isset($aParts['port']) ? (int)$aParts['port'] : ($aScheme === 'https' ? 443 : 80);
            $aNormalized = $aScheme . '://' . $aHost . ($aPort ? ':' . $aPort : '');
            if ($aNormalized === $originNormalized) { $isAllowed = true; break; }
        }
        if (!$isAllowed && $originScheme === 'http' && in_array($originHost, ['localhost', '127.0.0.1'], true)) $isAllowed = true;
        // Allow only an exact same-host origin; never use substring matching.
        $requestHost = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
        $requestHostOnly = strtolower(preg_replace('/:\d+$/', '', $requestHost) ?? $requestHost);
        $requestPort = preg_match('/:(\d+)$/', $requestHost, $portMatch) ? (int)$portMatch[1] : (($originScheme === 'https') ? 443 : 80);
        if (!$isAllowed && $originHost !== '' && $originHost === $requestHostOnly && $originPort === $requestPort) $isAllowed = true;
    }
    if ($isAllowed && $origin) {
        header("Access-Control-Allow-Origin: $origin");
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Accept');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
}

send_cors_headers();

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
try { $websitePdo = db_website(); } catch (Throwable $e) { app_log('website_db_connection_failed', ['error' => $e->getMessage()]); $websitePdo = null; }
try { $systemPdo = db_system(); } catch (Throwable $e) { app_log('system_db_connection_failed', ['error' => $e->getMessage()]); $systemPdo = null; }
// legacy
$pdo = $websitePdo;

function route(string $method, string $pattern, string $path): ?array {
    $regex = '#^' . preg_replace('#\{([a-zA-Z_]+)\}#', '(?P<$1>[^/]+)', $pattern) . '$#';
    if ($method !== ($GLOBALS['method'] ?? '')) return null;
    if (preg_match($regex, $path, $m)) {
        $params = [];
        foreach ($m as $k => $v) { if (is_string($k)) $params[$k] = urldecode($v); }
        return $params ?: ['_match' => true];
    }
    return null;
}

try {
    // Public/health
    if (route('GET', '/', $path)) json_response(['ok' => true, 'service' => 'Altar at the Gates Ministries API']);
    if (route('GET', '/health', $path)) json_response(['ok' => true, 'time' => now_sql(), 'db' => ['website'=>db_available('website'),'system'=>db_available('system')]]);

    // Public chatbot endpoints
    if (route('GET', '/chatbot/config', $path)) { ChatbotController::publicConfig($systemPdo); exit; }
    if (route('POST', '/chatbot/message', $path)) { ChatbotController::message($systemPdo, $websitePdo); exit; }
    if (route('POST', '/chatbot/clear', $path)) { ChatbotController::clearConversation($systemPdo); exit; }
    if (route('POST', '/chatbot/enquiries', $path)) { ChatbotController::submitEnquiry($systemPdo); exit; }

    // Auth (system)
    if (route('POST', '/auth/register', $path)) { AuthController::register($systemPdo); exit; }
    if (route('POST', '/auth/login', $path)) { AuthController::login($systemPdo); exit; }
    if (route('POST', '/auth/logout', $path)) { AuthController::logout($systemPdo); exit; }
    if (route('GET', '/auth/me', $path)) { AuthController::me($systemPdo); exit; }
    if (route('POST', '/auth/forgot-password', $path)) { AuthController::forgotPassword($systemPdo); exit; }
    if (route('POST', '/auth/profile', $path)) { AuthController::updateProfile($systemPdo); exit; }
    if (route('POST', '/auth/change-password', $path)) { AuthController::changePassword($systemPdo); exit; }
    if (route('POST', '/auth/avatar', $path)) { AuthController::uploadAvatar($systemPdo); exit; }

    // Public content (website), must never require auth
    if (route('GET', '/settings/public', $path)) json_response(['settings' => public_settings($websitePdo)]);
    if (route('GET', '/hero-slides', $path)) { ContentController::heroSlides($websitePdo); exit; }
    if (route('GET', '/daily-words', $path)) { ContentController::dailyWords($websitePdo); exit; }
    if ($params = route('GET', '/daily-words/{id}', $path)) { ContentController::dailyWord($websitePdo, (int)$params['id']); exit; }
    if (route('GET', '/events', $path)) { ContentController::events($websitePdo); exit; }
    if ($params = route('GET', '/events/{slug}', $path)) { ContentController::event($websitePdo, $params['slug']); exit; }
    if (route('GET', '/missions', $path)) { ContentController::missions($websitePdo); exit; }
    if ($params = route('GET', '/missions/{slug}', $path)) { ContentController::mission($websitePdo, $params['slug']); exit; }
    if (route('GET', '/gates/national', $path)) { ContentController::nationalGates($websitePdo); exit; }
    if ($params = route('GET', '/gates/national/{slug}', $path)) { ContentController::nationalGate($websitePdo, $params['slug']); exit; }
    if (route('GET', '/gates/international', $path)) { ContentController::internationalGates($websitePdo); exit; }
    if ($params = route('GET', '/gates/international/{slug}', $path)) { ContentController::internationalGate($websitePdo, $params['slug']); exit; }
    if (route('GET', '/leadership', $path)) { ContentController::leadership($websitePdo); exit; }
    if (route('GET', '/testimonies', $path)) { ContentController::testimonies($websitePdo); exit; }

    // Forms (system)
    if (route('POST', '/contact', $path)) { ContentController::contact($systemPdo); exit; }
    if (route('POST', '/prayer-requests', $path)) { ContentController::prayerRequest($systemPdo); exit; }

    // Newsletter (website)
    if (route('POST', '/newsletter', $path)) { ContentController::newsletter($websitePdo); exit; }

    // Donations / Pesapal (system), DISABLED until go-live
    if (route('POST', '/donations/initiate', $path)) { DonationController::initiate($systemPdo); exit; }
    if (route('GET', '/donations/callback', $path)) { DonationController::callback($systemPdo); exit; }
    if (route('POST', '/donations/ipn', $path)) { DonationController::ipn($systemPdo); exit; }
    if ($params = route('GET', '/donations/status/{reference}', $path)) { DonationController::status($systemPdo, $params['reference']); exit; }

    // Engagement (daily word + events)
    if ($params = route('GET', '/daily-words/{id}/comments', $path)) { ContentController::dailyWordComments($websitePdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/daily-words/{id}/comments', $path)) { ContentController::addDailyWordComment($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('GET', '/daily-words/{id}/reactions', $path)) { ContentController::dailyWordReactions($websitePdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/daily-words/{id}/react', $path)) { ContentController::reactDailyWord($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/daily-words/{id}/read', $path)) { ContentController::markDailyWordRead($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('GET', '/events/{id}/comments', $path)) { ContentController::eventComments($websitePdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/events/{id}/comments', $path)) { ContentController::addEventComment($websitePdo, $systemPdo, (int)$params['id']); exit; }

    // Admin (mixed)
    if (route('GET', '/admin/chatbot', $path)) { ChatbotController::adminDashboard($systemPdo); exit; }
    if (route('PUT', '/admin/chatbot/settings', $path)) { ChatbotController::adminSaveSettings($systemPdo); exit; }
    if (route('POST', '/admin/chatbot/test', $path)) { ChatbotController::adminTest($systemPdo, $websitePdo); exit; }
    if (route('GET', '/admin/chatbot/conversations', $path)) { ChatbotController::adminConversations($systemPdo); exit; }
    if ($params = route('GET', '/admin/chatbot/conversations/{id}', $path)) { ChatbotController::adminConversation($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/chatbot/enquiries', $path)) { ChatbotController::adminEnquiries($systemPdo); exit; }
    if ($params = route('PATCH', '/admin/chatbot/enquiries/{id}', $path)) { ChatbotController::adminUpdateEnquiry($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/chatbot/usage', $path)) { ChatbotController::adminUsage($systemPdo); exit; }
    if (route('POST', '/admin/chatbot/knowledge', $path)) { ChatbotController::adminSaveKnowledge($systemPdo); exit; }
    if ($params = route('PUT', '/admin/chatbot/knowledge/{id}', $path)) { ChatbotController::adminSaveKnowledge($systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/chatbot/knowledge/{id}', $path)) { ChatbotController::adminDeactivateKnowledge($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/overview', $path)) { ContentController::adminOverview($systemPdo, $websitePdo); exit; }
    if (route('GET', '/admin/messages', $path)) { ContentController::adminMessages($systemPdo); exit; }
    if (route('GET', '/admin/prayer-requests', $path)) { ContentController::adminPrayerRequests($systemPdo); exit; }
    if ($params = route('PATCH', '/admin/messages/{id}', $path)) { ContentController::adminUpdateMessage($systemPdo, (int)$params['id']); exit; }
    if ($params = route('PATCH', '/admin/prayer-requests/{id}', $path)) { ContentController::adminUpdatePrayerRequest($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/donations', $path)) { DonationController::adminList($systemPdo); exit; }
    if ($params = route('PATCH', '/admin/donations/{id}', $path)) { DonationController::adminUpdate($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/users', $path)) { AdminUserController::index($systemPdo); exit; }
    if (route('POST', '/admin/users', $path)) { AdminUserController::create($systemPdo); exit; }
    if ($params = route('PUT', '/admin/users/{id}', $path)) { AdminUserController::update($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/admin/users/{id}/reset-password', $path)) { AdminUserController::resetPassword($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/events', $path)) { ContentController::adminEvents($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/daily-words', $path)) { ContentController::adminCreateDailyWord($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/events', $path)) { ContentController::adminCreateEvent($websitePdo, $systemPdo); exit; }
    if ($params = route('PUT', '/admin/events/{id}', $path)) { ContentController::adminUpdateEvent($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/events/{id}', $path)) { ContentController::adminDeactivateEvent($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if (route('POST', '/admin/settings', $path)) { ContentController::adminSaveSettings($websitePdo, $systemPdo); exit; }
    if (route('GET', '/admin/notifications', $path) || route('GET', '/notifications', $path)) { ContentController::notifications($systemPdo); exit; }
    if (route('POST', '/notifications/read', $path)) { ContentController::markNotificationsRead($systemPdo); exit; }

    // Member
    if (route('GET', '/member/overview', $path)) { ContentController::memberOverview($systemPdo, $websitePdo); exit; }

    json_response(['message' => 'Not found', 'path' => $path], 404);
} catch (Throwable $e) {
    $code = is_int($e->getCode()) && $e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 500;
    app_log('api_error', ['path' => $path, 'method' => $method, 'error' => $e->getMessage(), 'file' => $e->getFile(), 'line' => $e->getLine()]);
    $payload = ['message' => $code === 500 ? 'Server error. Please try again or contact support.' : $e->getMessage()];
    $cfg = require __DIR__ . '/../config/config.php';
    if (($cfg['app_env'] ?? 'local') !== 'production') {
        $payload['debug'] = $e->getMessage();
        $payload['debug_file'] = basename($e->getFile()) . ':' . $e->getLine();
    }
    json_response($payload, $code);
}
