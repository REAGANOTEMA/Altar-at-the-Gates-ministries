<?php
declare(strict_types=1);
http_response_code(404);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Robots-Tag: noindex, nofollow');
echo json_encode(['message' => 'Not found'], JSON_UNESCAPED_SLASHES);
