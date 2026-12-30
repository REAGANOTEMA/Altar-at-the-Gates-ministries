<?php
declare(strict_types=1);

date_default_timezone_set('UTC');

if (!function_exists('str_starts_with')) {
    function str_starts_with(string $haystack, string $needle): bool {
        return $needle === '' || strpos($haystack, $needle) === 0;
    }
}
if (!function_exists('str_ends_with')) {
    function str_ends_with(string $haystack, string $needle): bool {
        return $needle === '' || substr($haystack, -strlen($needle)) === $needle;
    }
}
if (!function_exists('str_contains')) {
    function str_contains(string $haystack, string $needle): bool {
        return $needle === '' || strpos($haystack, $needle) !== false;
    }
}

function env_value_is_placeholder(string $v): bool {
    $t = trim($v);
    if ($t === '') return true;
    $u = strtoupper($t);
    foreach (['REPLACE_WITH_', 'SET_', 'GENERATE_', 'YOUR_', 'CHANGE_ME', 'CHANGEME', 'YOUR_PRIVATE_'] as $p) {
        if (strpos($u, $p) === 0) return true;
    }
    return false;
}

function app_env_get(string $key, $default = ''): string {
    $v = getenv($key);
    if ($v !== false && $v !== '') return (string)$v;
    if (isset($_ENV[$key]) && $_ENV[$key] !== '') return (string)$_ENV[$key];
    if (isset($_SERVER[$key]) && $_SERVER[$key] !== '') return (string)$_SERVER[$key];
    return (string)$default;
}

function app_private_dir(): ?string {
    $explicit = trim((string)app_env_get('APP_PRIVATE_DIR', ''));
    if ($explicit !== '' && is_dir($explicit) && is_writable($explicit)) return rtrim($explicit, '/\\');
    $docRoot = realpath((string)($_SERVER['DOCUMENT_ROOT'] ?? ''));
    $projectRoot = realpath(dirname(__DIR__, 2));
    if ($projectRoot !== false && ($docRoot === false || strcasecmp($docRoot, $projectRoot) === 0)) {
        $outside = dirname($projectRoot) . DIRECTORY_SEPARATOR . '.altar_private_storage';
        if (!is_dir($outside)) { @mkdir($outside, 0700, true); }
        if (is_dir($outside) && is_writable($outside)) return $outside;
    }
    return null;
}

$GLOBALS['altar_env_file_loaded'] = null;

function env_file_loaded(): ?string {
    return isset($GLOBALS['altar_env_file_loaded']) && is_string($GLOBALS['altar_env_file_loaded'])
        ? $GLOBALS['altar_env_file_loaded'] : null;
}

function load_env(string $path): void {
    $root = dirname($path);
    $selected = null;
    $explicit = trim((string)getenv('APP_ENV_FILE'));
    if ($explicit !== '' && is_file($explicit) && is_readable($explicit)) {
        $selected = $explicit;
    } else {
        $appEnv = strtolower(trim((string)app_env_get('APP_ENV', '')));
        $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? $_SERVER['SERVER_NAME'] ?? ''));
        $host = preg_replace('/:\d+$/', '', $host) ?: $host;
        $isLocalHost = $host === '' || in_array($host, ['localhost', '127.0.0.1', '::1'], true)
            || str_ends_with($host, '.local') || str_ends_with($host, '.test');
        $isDev = $appEnv === 'development' || $appEnv === 'local' || ($appEnv === '' && $isLocalHost);
        $candidates = $isDev
            ? [$root . '/.env.local', $root . '/.env.development', $root . '/.env']
            : [$root . '/.env.production', $root . '/.env'];
        foreach ($candidates as $candidate) {
            if (is_file($candidate) && is_readable($candidate)) { $selected = $candidate; break; }
        }
    }
    if ($selected === null) return;
    $content = @file_get_contents($selected);
    if ($content === false) return;
    $content = preg_replace('/^\xEF\xBB\xBF/', '', $content);
    $lines = preg_split('/\r\n|\r|\n/', (string)$content) ?: [];
    $GLOBALS['altar_env_file_loaded'] = basename($selected);
    foreach ($lines as $line) {
        $line = trim((string)$line);
        if ($line === '' || str_starts_with($line, '#')) continue;
        if (str_starts_with($line, 'export ')) $line = trim(substr($line, 7));
        if (!str_contains($line, '=')) continue;
        [$k, $v] = array_map('trim', explode('=', $line, 2));
        $v = trim($v, "\"'");
        if ($k === '') continue;
        if (env_value_is_placeholder($v)) continue;
        $existing = app_env_get($k, '');
        if ($existing !== '' && !env_value_is_placeholder($existing)) continue;
        $_ENV[$k] = $v;
        $_SERVER[$k] = $v;
        if (function_exists('putenv')) { @putenv($k . '=' . $v); }
    }
}

function json_response($data, int $status = 200): void {
    http_response_code($status);
    if (!headers_sent()) { header('Content-Type: application/json; charset=utf-8'); }
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function get_json_body(): array {
    $raw = file_get_contents('php://input') ?: '';
    $data = json_decode($raw, true);
    if (is_array($data)) return $data;
    if (!empty($_POST)) return $_POST;
    return [];
}

function request_method(): string { return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET'); }

function request_path(): string {
    if (!empty($_GET['__api_route']) && is_string($_GET['__api_route'])) {
        $routed = '/' . trim(rawurldecode($_GET['__api_route']), '/');
        return $routed === '' ? '/' : $routed;
    }
    $uri = $_SERVER['REQUEST_URI'] ?? '/';
    $path = rawurldecode((string)(parse_url($uri, PHP_URL_PATH) ?: '/'));
    $script = rawurldecode(str_replace('\\', '/', (string)($_SERVER['SCRIPT_NAME'] ?? '')));
    $scriptName = $script ? basename($script) : '';
    $scriptDir = $script ? rtrim(dirname($script), '/') : '';
    if ($scriptDir && $scriptDir !== '' && $scriptDir !== '.') {
        if ($path === $scriptDir) { $path = '/'; }
        elseif (str_starts_with($path, $scriptDir . '/')) { $path = substr($path, strlen($scriptDir)) ?: '/'; }
    }
    if ($script && str_starts_with($path, $script)) { $path = substr($path, strlen($script)) ?: '/'; }
    elseif ($scriptName && str_ends_with($path, '/' . $scriptName)) { $path = '/'; }
    $prefixes = ['/api.php', '/api', '/backend/api/index.php', '/backend/api'];
    foreach ($prefixes as $prefix) {
        if ($path === $prefix) { $path = '/'; break; }
        if (str_starts_with($path, $prefix . '/')) { $path = substr($path, strlen($prefix)); break; }
    }
    $path = '/' . trim($path, '/');
    return $path === '' ? '/' : $path;
}

function bearer_token(): ?string {
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/Bearer\s+(.*)$/i', $h, $m)) return trim($m[1]);
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        $ah = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        if (preg_match('/Bearer\s+(.*)$/i', (string)$ah, $m)) return trim($m[1]);
    }
    return null;
}

function base64url_encode(string $data): string { return rtrim(strtr(base64_encode($data), '+/', '-_'), '='); }
function base64url_decode(string $data): string { $pad = strlen($data) % 4; if ($pad) $data .= str_repeat('=', 4 - $pad); return (string)base64_decode(strtr($data, '-_', '+/')); }
function jwt_encode(array $payload, string $secret): string {
    $header = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload['iat'] = $payload['iat'] ?? time();
    $payload['exp'] = $payload['exp'] ?? (time() + 60 * 60 * 24 * 7);
    $body = base64url_encode(json_encode($payload));
    $sig = base64url_encode(hash_hmac('sha256', "$header.$body", $secret, true));
    return "$header.$body.$sig";
}
function jwt_decode(string $token, string $secret): ?array {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    [$h, $b, $s] = $parts;
    $expected = base64url_encode(hash_hmac('sha256', "$h.$b", $secret, true));
    if (!hash_equals($expected, $s)) return null;
    $payload = json_decode(base64url_decode($b), true);
    if (!is_array($payload)) return null;
    if (isset($payload['exp']) && time() > (int)$payload['exp']) return null;
    return $payload;
}

function require_fields(array $data, array $fields): void {
    $missing = [];
    foreach ($fields as $f) { if (!isset($data[$f]) || trim((string)$data[$f]) === '') $missing[$f] = ['Required']; }
    if ($missing) json_response(['message' => 'Missing required fields', 'errors' => $missing], 422);
}
function sanitize_string($v): string { return trim((string)($v ?? '')); }
function app_mb_strlen(string $value): int {
    if (function_exists('mb_strlen')) return mb_strlen($value, 'UTF-8');
    $matched = preg_match_all('/./us', $value, $unused);
    return $matched === false ? strlen($value) : $matched;
}
function app_mb_substr(string $value, int $start, ?int $length = null): string {
    if (function_exists('mb_substr')) return mb_substr($value, $start, $length, 'UTF-8');
    if (preg_match('//u', $value) !== 1) return $length === null ? substr($value, $start) : substr($value, $start, $length);
    $chars = preg_split('//u', $value, -1, PREG_SPLIT_NO_EMPTY) ?: [];
    $slice = $length === null ? array_slice($chars, $start) : array_slice($chars, $start, $length);
    return implode('', $slice);
}
function app_mb_strtolower(string $value): string { return function_exists('mb_strtolower') ? mb_strtolower($value, 'UTF-8') : strtolower($value); }
function now_sql(): string { return date('Y-m-d H:i:s'); }
function app_log(string $message, array $context = []): void {
    try {
        $safe = [];
        foreach ($context as $key => $value) {
            if (stripos((string)$key, 'pass') !== false
                || stripos((string)$key, 'secret') !== false
                || stripos((string)$key, 'token') !== false
                || stripos((string)$key, 'key') !== false) continue;
            $safe[$key] = is_string($value) ? substr($value, 0, 300) : $value;
        }
        $line = '[' . date('Y-m-d H:i:s') . '] ' . $message;
        if ($safe) $line .= ' ' . json_encode($safe, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $privateDir = app_private_dir();
        if ($privateDir !== null) {
            @file_put_contents($privateDir . '/app.log', $line . PHP_EOL, FILE_APPEND | LOCK_EX);
            return;
        }
        $localDir = __DIR__ . '/../logs';
        $docRoot = realpath((string)($_SERVER['DOCUMENT_ROOT'] ?? ''));
        $localReal = realpath($localDir);
        if ($docRoot !== false && $localReal !== false && str_starts_with($localReal, $docRoot . DIRECTORY_SEPARATOR)) {
            if (function_exists('syslog')) { @syslog(LOG_ERR, 'altar: ' . $line); }
            return;
        }
        if (!is_dir($localDir)) @mkdir($localDir, 0770, true);
        @file_put_contents($localDir . '/app.log', $line . PHP_EOL, FILE_APPEND | LOCK_EX);
    } catch (Throwable $e) { }
}
function audit_log(PDO $pdo, ?int $userId, string $action, string $entity, $entityId = null, array $meta = []): void {
    try {
        $stmt = $pdo->prepare("INSERT INTO audit_logs (user_id, action, entity, entity_id, meta_json, ip_address, created_at) VALUES (?,?,?,?,?,?,?)");
        $stmt->execute([$userId, $action, $entity, $entityId ? (string)$entityId : null, json_encode($meta), $_SERVER['REMOTE_ADDR'] ?? null, now_sql()]);
    } catch (Throwable $e) { }
}
function ensure_upload_dir(string $dir): void { if (!is_dir($dir)) @mkdir($dir, 0775, true); }
function slugify(string $s): string { $s = strtolower(trim($s)); $s = preg_replace('/[^a-z0-9]+/', '-', $s); return trim((string)$s, '-'); }