<?php
declare(strict_types=1);
// Public API entrypoint.
// Works when called directly (Apache/Nginx/PHP built-in) and when included by router.php.
try {
    require_once __DIR__ . '/backend/api/index.php';
} catch (Throwable $e) {
    while (ob_get_level() > 0) { @ob_end_clean(); }
    http_response_code(500);
    if (!headers_sent()) { header('Content-Type: application/json; charset=utf-8'); }
    echo json_encode(['message' => 'Server error. Please try again or contact support.']);
}

