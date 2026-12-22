<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/../config/database.php';

function auth_user(PDO $pdo): ?array {
    $token = bearer_token();
    if (!$token) return null;
    $cfg = app_config();
    $payload = jwt_decode($token, $cfg['jwt_secret']);
    if (!$payload || empty($payload['sub'])) return null;
    $stmt = $pdo->prepare("SELECT id, name, email, phone, country, avatar_url, email_verified_at, status FROM users WHERE id = ? LIMIT 1");
    $stmt->execute([(int)$payload['sub']]);
    $user = $stmt->fetch();
    if (!$user || ($user['status'] ?? 'active') !== 'active') return null;
    $roles = $pdo->prepare("SELECT r.name FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=?");
    $roles->execute([$user['id']]);
    $user['roles'] = array_values(array_map(fn($r) => $r['name'], $roles->fetchAll()));
    $perms = $pdo->prepare("SELECT p.name FROM permissions p
        INNER JOIN role_permissions rp ON rp.permission_id=p.id
        INNER JOIN user_roles ur ON ur.role_id=rp.role_id
        WHERE ur.user_id=?");
    $perms->execute([$user['id']]);
    $user['permissions'] = array_values(array_unique(array_map(fn($r) => $r['name'], $perms->fetchAll())));
    return $user;
}

function require_auth(PDO $pdo): array {
    $user = auth_user($pdo);
    if (!$user) json_response(['message' => 'Unauthenticated'], 401);
    return $user;
}

function require_role(array $user, array $roles): void {
    if (in_array('super_admin', $user['roles'] ?? [], true)) return;
    foreach ($roles as $r) if (in_array($r, $user['roles'] ?? [], true)) return;
    json_response(['message' => 'Forbidden'], 403);
}

function require_permission(array $user, string $perm): void {
    if (in_array('super_admin', $user['roles'] ?? [], true)) return;
    if (in_array($perm, $user['permissions'] ?? [], true)) return;
    // also allow role-based broad access
    json_response(['message' => 'Forbidden'], 403);
}
