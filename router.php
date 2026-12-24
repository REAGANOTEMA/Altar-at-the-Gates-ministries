<?php
declare(strict_types=1);
// Router for PHP built-in server: php -S localhost:8080 router.php
$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if (preg_match('#^/api(/.*)?$#', $uri) || preg_match('#^/backend/api(/.*)?$#', $uri)) {
    require __DIR__ . '/api.php';
    return true;
}
$path = __DIR__ . $uri;
if ($uri !== '/' && is_file($path)) {
    return false; // serve static file
}
// SPA fallback
$index = __DIR__ . '/index.html';
if (is_file($index)) {
    header('Content-Type: text/html; charset=UTF-8');
    readfile($index);
    return true;
}
http_response_code(404);
echo 'Not found';
