<?php
declare(strict_types=1);
require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/../config/database.php';

function auth_user(?PDO $pdo): ?array {
    if (!$pdo) return null;
    $token = bearer_token();
    if (!$token) return null;
    $cfg = app_config();
    $secret = (string)($cfg['jwt_secret'] ?? '');
    if (strlen($secret) < 32) {
        app_log('auth_secret_missing', ['path' => request_path()]);
        return null;
    }
    $payload = jwt_decode($token, $secret);
    if (!$payload || empty($payload['sub'])) return null;
    try {
        $stmt = $pdo->prepare("SELECT id, name, email, phone, country, avatar_url, email_verified_at, status FROM users WHERE id = ? LIMIT 1");
        $stmt->execute([(int)$payload['sub']]);
        $user = $stmt->fetch();
    } catch (Throwable $e) {
        app_log('auth_user_lookup_failed', ['error' => $e->getMessage()]);
        return null;
    }
    if (!$user || ($user['status'] ?? 'active') !== 'active') return null;
    if (function_exists('app_avatar_url')) $user['avatar_url'] = app_avatar_url($user['avatar_url'] ?? null);
    try {
        $policy = $pdo->prepare('SELECT must_change_password FROM user_password_policy WHERE user_id=? LIMIT 1');
        $policy->execute([(int)$user['id']]);
        $user['must_change_password'] = (bool)$policy->fetchColumn();
    } catch (Throwable $e) {
        $user['must_change_password'] = false;
    }
    try {
        $roles = $pdo->prepare("SELECT r.name FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=?");
        $roles->execute([$user['id']]);
        $user['roles'] = array_values(array_map(function($r){ return $r['name']; }, $roles->fetchAll()));
    } catch (Throwable $e) { $user['roles'] = []; }
    try {
        $perms = $pdo->prepare("SELECT p.name FROM permissions p
            INNER JOIN role_permissions rp ON rp.permission_id=p.id
            INNER JOIN user_roles ur ON ur.role_id=rp.role_id
            WHERE ur.user_id=?");
        $perms->execute([$user['id']]);
        $user['permissions'] = array_values(array_unique(array_map(function($r){ return $r['name']; }, $perms->fetchAll())));
    } catch (Throwable $e) { $user['permissions'] = []; }
    try {
        $profile = $pdo->prepare("SELECT bio,ministry_role,location FROM member_profiles WHERE user_id=? LIMIT 1");
        $profile->execute([(int)$user['id']]);
        $prof = $profile->fetch();
        $user['bio'] = $prof['bio'] ?? '';
        $user['ministry_role'] = $prof['ministry_role'] ?? '';
        $user['location'] = $prof['location'] ?? '';
    } catch (Throwable $e) {
        $user['bio'] = ''; $user['ministry_role'] = ''; $user['location'] = '';
    }
    return $user;
}

function current_user(?PDO $pdo): ?array {
    return auth_user($pdo);
}

function require_auth(?PDO $pdo): array {
    if (!$pdo) json_response(['message' => 'Authentication service unavailable'], 503);
    $user = auth_user($pdo);
    if (!$user) json_response(['message' => 'Unauthenticated'], 401);
    if (!empty($user['must_change_password'])) {
        $allowedPaths = ['/auth/me', '/auth/change-password', '/auth/logout'];
        if (!in_array(request_path(), $allowedPaths, true)) {
            json_response(['message' => 'You must change your temporary password before using ministry tools.', 'code' => 'password_change_required'], 403);
        }
    }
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
    json_response(['message' => 'Forbidden'], 403);
}
