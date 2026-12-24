<?php
declare(strict_types=1);
// Public API entrypoint.
// Works when called directly (Apache/Nginx/PHP built-in) and when included by router.php.
require_once __DIR__ . '/backend/api/index.php';
