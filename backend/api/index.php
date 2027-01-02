<?php
declare(strict_types=1);

ob_start();

register_shutdown_function(static function (): void {
    $err = error_get_last();
    if ($err && in_array($err['type'] ?? 0, [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
        $logDir = __DIR__ . '/../logs';
        if (!is_dir($logDir)) { @mkdir($logDir, 0775, true); }
        @file_put_contents($logDir . '/php_fatal.log', '[' . date('Y-m-d H:i:s') . '] ' . json_encode($err) . PHP_EOL, FILE_APPEND);
        while (ob_get_level() > 0) { @ob_end_clean(); }
        if (!headers_sent()) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
        }
        echo json_encode(['message' => 'Server error. Please try again or contact support.'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
});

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
require_once __DIR__ . '/../controllers/OfficeController.php';
require_once __DIR__ . '/../controllers/WebsiteAdminController.php';
require_once __DIR__ . '/../controllers/TeamMessageController.php';
require_once __DIR__ . '/../controllers/MemberMessageController.php';
require_once __DIR__ . '/../controllers/CommunityMessageController.php';
require_once __DIR__ . '/../controllers/TemporaryVerseController.php';
require_once __DIR__ . '/../controllers/CallController.php';

load_env(dirname(__DIR__, 2) . '/.env');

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
// Reconcile additive schema changes idempotently so new features never fail with a bare 503.
if ($systemPdo instanceof PDO) { SchemaService::ensureSystem($systemPdo); }
if ($websitePdo instanceof PDO) { SchemaService::ensureWebsite($websitePdo); }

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

    // Protected diagnostics (set DIAG_TOKEN in server env; pass X-Diag-Token header).
    // Full diagnostics are available via the CLI tool backend/bin/diagnose.php.
    if (route('GET', '/diagnostics', $path)) {
        $cfg = app_config();
        $token = (string)($cfg['diagnostics_token'] ?? '');
        $given = (string)($_SERVER['HTTP_X_DIAG_TOKEN'] ?? '');
        if ($token === '' || $given === '' || !hash_equals($token, $given)) {
            json_response(['message' => 'Forbidden'], 403);
        }
        $report = [
            'ok' => true,
            'time' => now_sql(),
            'php_version' => PHP_VERSION,
            'extensions' => [
                'pdo_mysql' => extension_loaded('pdo_mysql'),
                'mbstring' => extension_loaded('mbstring'),
                'curl' => extension_loaded('curl'),
                'openssl' => extension_loaded('openssl'),
                'json' => extension_loaded('json'),
            ],
            'config' => [
                'app_env' => $cfg['app_env'] ?? null,
                'app_debug' => (bool)($cfg['app_debug'] ?? false),
                'env_file' => function_exists('env_file_loaded') ? env_file_loaded() : null,
                'app_key_set' => strlen((string)($cfg['jwt_secret'] ?? '')) >= 32,
                'api_base_url' => $cfg['api_base_url'] ?? null,
            ],
            'db' => [],
            'notice' => 'Use backend/bin/diagnose.php on the server for full diagnostics.',
        ];
        foreach (['website', 'system'] as $which) {
            $item = ['ok' => false, 'table_count' => 0, 'missing_tables' => [], 'error' => null];
            try {
                $pdoDiag = $which === 'system' ? db_system() : db_website();
                $item['ok'] = true;
                $tables = $pdoDiag->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN) ?: [];
                $required = $which === 'system'
                    ? ['users','roles','user_roles','contact_inquiries','prayer_requests','donations','chatbot_settings','ai_conversations','ai_messages','chatbot_enquiries','ai_knowledge_base','password_resets','member_profiles','login_attempts','notifications','notification_reads','user_password_policy','chatbot_usage','chatbot_rate_limits']
                    : ['ministry_settings','hero_slides','daily_words','events','leadership_members','newsletter_subscribers'];
                foreach ($required as $t) { if (!in_array($t, $tables, true)) $item['missing_tables'][] = $t; }
                $item['table_count'] = count($tables);
            } catch (Throwable $e) {
                $item['error'] = 'Connection or query failed (see private log)';
            }
            $report['db'][$which] = $item;
        }
        json_response($report);
    }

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

    // Temporary 24-hour Bible verses ("stories"): public read, authenticated write.
    if (route('GET', '/temporary-verses', $path)) { TemporaryVerseController::feed($systemPdo); exit; }
    if (route('POST', '/temporary-verses', $path)) { TemporaryVerseController::create($systemPdo); exit; }
    if ($params = route('GET', '/temporary-verses/{id}', $path)) { TemporaryVerseController::show($systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/temporary-verses/{id}', $path)) { TemporaryVerseController::remove($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/temporary-verses/{id}/react', $path)) { TemporaryVerseController::react($systemPdo, (int)$params['id']); exit; }
    if ($params = route('GET', '/temporary-verses/{id}/comments', $path)) { TemporaryVerseController::comments($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/temporary-verses/{id}/comments', $path)) { TemporaryVerseController::addComment($systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/temporary-verses/{id}/comments/{commentId}', $path)) { TemporaryVerseController::deleteComment($systemPdo, (int)$params['id'], (int)$params['commentId']); exit; }
    if ($params = route('POST', '/temporary-verses/{id}/view', $path)) { TemporaryVerseController::view($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/temporary-verses/{id}/report', $path)) { TemporaryVerseController::report($systemPdo, (int)$params['id']); exit; }

    // Live call metadata + WebRTC signaling (no recording or media storage).
    if (route('GET', '/calls/config', $path)) { CallController::config($systemPdo); exit; }
    if (route('GET', '/calls/active', $path)) { CallController::active($systemPdo); exit; }
    if (route('POST', '/calls/initiate', $path)) { CallController::initiate($systemPdo); exit; }
    if ($params = route('GET', '/calls/{id}', $path)) { CallController::show($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/calls/{id}/accept', $path)) { CallController::accept($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/calls/{id}/reject', $path)) { CallController::reject($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/calls/{id}/end', $path)) { CallController::end($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/calls/{id}/signal', $path)) { CallController::signal($systemPdo, (int)$params['id']); exit; }
    if ($params = route('GET', '/calls/{id}/signals', $path)) { CallController::signals($systemPdo, (int)$params['id']); exit; }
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
    if (route('POST', '/testimonies', $path)) { ContentController::submitTestimony($websitePdo, $systemPdo); exit; }
    if (route('GET', '/announcements', $path)) { WebsiteAdminController::publicAnnouncements($websitePdo); exit; }
    if (route('GET', '/search', $path)) { ContentController::search($websitePdo); exit; }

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
    if ($params = route('POST', '/events/{slug}/registrations', $path)) { ContentController::registerForEvent($websitePdo, $systemPdo, $params['slug']); exit; }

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

    // Office dashboards, departments and activity feed
    if (route('GET', '/admin/office', $path)) { OfficeController::officeOverview($systemPdo, $websitePdo); exit; }
    if (route('GET', '/admin/departments', $path)) { OfficeController::departments($systemPdo, $websitePdo); exit; }
    if (route('POST', '/admin/departments', $path)) { OfficeController::createDepartment($systemPdo); exit; }
    if ($params = route('PUT', '/admin/departments/{id}', $path)) { OfficeController::updateDepartment($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/activity', $path)) { OfficeController::activity($systemPdo); exit; }

    // Website management (hero slides, gates, missions, leadership, testimonies, announcements, daily words, media)
    if (route('GET', '/admin/hero-slides', $path)) { WebsiteAdminController::listHeroSlides($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/hero-slides', $path)) { WebsiteAdminController::createHeroSlide($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/hero-slides/reorder', $path)) { WebsiteAdminController::reorderHeroSlides($websitePdo, $systemPdo); exit; }
    if ($params = route('PUT', '/admin/hero-slides/{id}', $path)) { WebsiteAdminController::updateHeroSlide($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/hero-slides/{id}', $path)) { WebsiteAdminController::deactivateHeroSlide($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/gates/national', $path)) { WebsiteAdminController::listGates($websitePdo, $systemPdo, 'national'); exit; }
    if (route('POST', '/admin/gates/national', $path)) { WebsiteAdminController::createGate($websitePdo, $systemPdo, 'national'); exit; }
    if ($params = route('PUT', '/admin/gates/national/{id}', $path)) { WebsiteAdminController::updateGate($websitePdo, $systemPdo, 'national', (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/gates/national/{id}', $path)) { WebsiteAdminController::deactivateGate($websitePdo, $systemPdo, 'national', (int)$params['id']); exit; }
    if (route('GET', '/admin/gates/international', $path)) { WebsiteAdminController::listGates($websitePdo, $systemPdo, 'international'); exit; }
    if (route('POST', '/admin/gates/international', $path)) { WebsiteAdminController::createGate($websitePdo, $systemPdo, 'international'); exit; }
    if ($params = route('PUT', '/admin/gates/international/{id}', $path)) { WebsiteAdminController::updateGate($websitePdo, $systemPdo, 'international', (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/gates/international/{id}', $path)) { WebsiteAdminController::deactivateGate($websitePdo, $systemPdo, 'international', (int)$params['id']); exit; }
    if (route('GET', '/admin/missions', $path)) { WebsiteAdminController::listMissions($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/missions', $path)) { WebsiteAdminController::createMission($websitePdo, $systemPdo); exit; }
    if ($params = route('PUT', '/admin/missions/{id}', $path)) { WebsiteAdminController::updateMission($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/missions/{id}', $path)) { WebsiteAdminController::deactivateMission($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/leadership', $path)) { WebsiteAdminController::listLeadership($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/leadership', $path)) { WebsiteAdminController::createLeader($websitePdo, $systemPdo); exit; }
    if ($params = route('PUT', '/admin/leadership/{id}', $path)) { WebsiteAdminController::updateLeader($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/leadership/{id}', $path)) { WebsiteAdminController::deactivateLeader($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/testimonies', $path)) { WebsiteAdminController::listTestimonies($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/testimonies', $path)) { WebsiteAdminController::createTestimony($websitePdo, $systemPdo); exit; }
    if ($params = route('PUT', '/admin/testimonies/{id}', $path)) { WebsiteAdminController::updateTestimony($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/testimonies/{id}', $path)) { WebsiteAdminController::rejectTestimony($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/announcements', $path)) { WebsiteAdminController::listAnnouncements($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/announcements', $path)) { WebsiteAdminController::createAnnouncement($websitePdo, $systemPdo); exit; }
    if ($params = route('PUT', '/admin/announcements/{id}', $path)) { WebsiteAdminController::updateAnnouncement($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/announcements/{id}', $path)) { WebsiteAdminController::deactivateAnnouncement($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/daily-words', $path)) { WebsiteAdminController::listDailyWords($websitePdo, $systemPdo); exit; }
    if ($params = route('PUT', '/admin/daily-words/{id}', $path)) { WebsiteAdminController::updateDailyWord($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/daily-words/{id}', $path)) { WebsiteAdminController::archiveDailyWord($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/settings', $path)) { WebsiteAdminController::getSettings($websitePdo, $systemPdo); exit; }
    if (route('GET', '/admin/system-info', $path)) { ContentController::systemInfo($systemPdo, $websitePdo); exit; }
    if (route('GET', '/admin/media', $path)) { WebsiteAdminController::listMedia($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/media', $path)) { WebsiteAdminController::saveMedia($websitePdo, $systemPdo); exit; }
    if ($params = route('DELETE', '/admin/media/{id}', $path)) { WebsiteAdminController::deleteMedia($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/messages', $path)) { ContentController::adminMessages($systemPdo); exit; }
    if (route('GET', '/admin/prayer-requests', $path)) { ContentController::adminPrayerRequests($systemPdo); exit; }
    if ($params = route('PATCH', '/admin/messages/{id}', $path)) { ContentController::adminUpdateMessage($systemPdo, (int)$params['id']); exit; }
    if ($params = route('PATCH', '/admin/prayer-requests/{id}', $path)) { ContentController::adminUpdatePrayerRequest($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/team-contacts', $path)) { TeamMessageController::contacts($systemPdo); exit; }
    if (route('GET', '/admin/team-conversations', $path)) { TeamMessageController::listConversations($systemPdo); exit; }
    if (route('POST', '/admin/team-conversations', $path)) { TeamMessageController::createConversation($systemPdo); exit; }
    if ($params = route('GET', '/admin/team-conversations/{id}', $path)) { TeamMessageController::getConversation($systemPdo, (int)$params['id']); exit; }
    if ($params = route('PATCH', '/admin/team-conversations/{id}', $path)) { TeamMessageController::updateConversation($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/admin/team-conversations/{id}/messages', $path)) { TeamMessageController::postMessage($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/member-conversations', $path)) { MemberMessageController::adminListConversations($systemPdo); exit; }
    if ($params = route('GET', '/admin/member-conversations/{id}', $path)) { MemberMessageController::adminGetConversation($systemPdo, (int)$params['id']); exit; }
    if ($params = route('PATCH', '/admin/member-conversations/{id}', $path)) { MemberMessageController::adminUpdateConversation($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/admin/member-conversations/{id}/messages', $path)) { MemberMessageController::adminPostMessage($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/community/reports', $path)) { CommunityMessageController::adminReports($systemPdo); exit; }
    if ($params = route('PATCH', '/admin/community/reports/{id}', $path)) { CommunityMessageController::adminUpdateReport($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/temporary-verses/reports', $path)) { TemporaryVerseController::adminReports($systemPdo); exit; }
    if ($params = route('PATCH', '/admin/temporary-verses/reports/{id}', $path)) { TemporaryVerseController::adminUpdateReport($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/donations', $path)) { DonationController::adminList($systemPdo); exit; }
    if ($params = route('PATCH', '/admin/donations/{id}', $path)) { DonationController::adminUpdate($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/users', $path)) { AdminUserController::index($systemPdo); exit; }
    if (route('POST', '/admin/users', $path)) { AdminUserController::create($systemPdo); exit; }
    if ($params = route('PUT', '/admin/users/{id}', $path)) { AdminUserController::update($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/admin/users/{id}/reset-password', $path)) { AdminUserController::resetPassword($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/admin/events', $path)) { ContentController::adminEvents($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/daily-words', $path)) { ContentController::adminCreateDailyWord($websitePdo, $systemPdo); exit; }
    if (route('POST', '/admin/events', $path)) { ContentController::adminCreateEvent($websitePdo, $systemPdo); exit; }
    if ($params = route('GET', '/admin/events/{id}/registrations', $path)) { ContentController::adminEventRegistrations($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('PATCH', '/admin/event-registrations/{id}', $path)) { ContentController::adminUpdateEventRegistration($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('PUT', '/admin/events/{id}', $path)) { ContentController::adminUpdateEvent($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/admin/events/{id}', $path)) { ContentController::adminDeactivateEvent($websitePdo, $systemPdo, (int)$params['id']); exit; }
    if (route('POST', '/admin/settings', $path)) { ContentController::adminSaveSettings($websitePdo, $systemPdo); exit; }
    if (route('GET', '/admin/notifications', $path) || route('GET', '/notifications', $path)) { ContentController::notifications($systemPdo); exit; }
    if (route('POST', '/notifications/read', $path)) { ContentController::markNotificationsRead($systemPdo); exit; }

    // Member
    if (route('GET', '/member/overview', $path)) { ContentController::memberOverview($systemPdo, $websitePdo); exit; }
    if (route('GET', '/member/leaders', $path)) { MemberMessageController::leaders($systemPdo); exit; }
    if (route('GET', '/member/conversations', $path)) { MemberMessageController::listConversations($systemPdo); exit; }
    if (route('POST', '/member/conversations', $path)) { MemberMessageController::createConversation($systemPdo); exit; }
    if ($params = route('GET', '/member/conversations/{id}', $path)) { MemberMessageController::getConversation($systemPdo, (int)$params['id']); exit; }
    if ($params = route('PATCH', '/member/conversations/{id}', $path)) { MemberMessageController::updateConversation($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/member/conversations/{id}/messages', $path)) { MemberMessageController::postMessage($systemPdo, (int)$params['id']); exit; }

    // Community member-to-member messaging, attachments, blocks, reports.
    if (route('GET', '/member/directory', $path)) { CommunityMessageController::directory($systemPdo); exit; }
    if (route('GET', '/member/blocks', $path)) { CommunityMessageController::listBlocks($systemPdo); exit; }
    if ($params = route('POST', '/member/blocks/{id}', $path)) { CommunityMessageController::block($systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/member/blocks/{id}', $path)) { CommunityMessageController::unblock($systemPdo, (int)$params['id']); exit; }
    if (route('GET', '/member/community/conversations', $path)) { CommunityMessageController::listConversations($systemPdo); exit; }
    if (route('POST', '/member/community/conversations', $path)) { CommunityMessageController::createConversation($systemPdo); exit; }
    if ($params = route('GET', '/member/community/conversations/{id}', $path)) { CommunityMessageController::getConversation($systemPdo, (int)$params['id']); exit; }
    if ($params = route('PATCH', '/member/community/conversations/{id}', $path)) { CommunityMessageController::updateConversation($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/member/community/conversations/{id}/messages', $path)) { CommunityMessageController::postMessage($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/member/community/conversations/{id}/typing', $path)) { CommunityMessageController::typing($systemPdo, (int)$params['id']); exit; }
    if ($params = route('PATCH', '/member/community/messages/{id}', $path)) { CommunityMessageController::updateMessage($systemPdo, (int)$params['id']); exit; }
    if ($params = route('DELETE', '/member/community/messages/{id}', $path)) { CommunityMessageController::deleteMessage($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/member/community/messages/{id}/forward', $path)) { CommunityMessageController::forwardMessage($systemPdo, (int)$params['id']); exit; }
    if ($params = route('POST', '/member/community/messages/{id}/report', $path)) { CommunityMessageController::reportMessage($systemPdo, (int)$params['id']); exit; }
    if ($params = route('GET', '/member/community/attachments/{id}', $path)) { CommunityMessageController::downloadAttachment($systemPdo, (int)$params['id']); exit; }

    json_response(['message' => 'Not found', 'path' => $path], 404);
} catch (Throwable $e) {
    $code = is_int($e->getCode()) && $e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 500;
    if ($code < 500) {
        $public = $e->getMessage();
        if (!preg_match('/^[A-Za-z0-9 .,\'\-\/]{1,160}$/', $public)) {
            $public = 'Request could not be completed.';
            $code = 400;
        }
    } else {
        $public = 'Server error. Please try again or contact support.';
    }
    app_log('api_error', [
        'path' => $path,
        'method' => $method,
        'exception' => get_class($e),
        'code' => is_numeric($e->getCode()) ? (string)$e->getCode() : 'runtime',
        'file' => basename($e->getFile()),
        'line' => $e->getLine(),
    ]);
    json_response(['message' => $public], $code);
}
