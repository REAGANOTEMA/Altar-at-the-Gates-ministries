<?php
declare(strict_types=1);
// Local PHP development server only. Production uses Apache .htaccess.
$uri = rawurldecode((string)(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/'));
if (preg_match('#^/api(?:\.php)?(?:/|$)#', $uri)) {
    require __DIR__ . '/api.php';
    return true;
}
if (str_contains($uri, '..') || preg_match('#(^|/)\.(?!well-known/)|(^|/)(backend|database|frontend|docs|tests|vendor|scripts)(/|$)|\.(php|sql|log|md)$#i', $uri)) {
    http_response_code(404); echo 'Not found'; return true;
}
$file = __DIR__ . $uri;
if ($uri !== '/' && is_file($file)) return false;
if ($uri !== '/' && is_dir($file) && is_file($file . '/index.html')) return false;
if (preg_match('#\.[a-z0-9]+$#i', $uri)) { http_response_code(404); return true; }
header('Content-Type: text/html; charset=UTF-8');
readfile(__DIR__ . '/index.html');
return true;
