<?php
declare(strict_types=1);

class AuthController {
    public static function register(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Database not configured'], 500);
        $d = get_json_body();
        require_fields($d, ['name','email','password']);
        $name = sanitize_string($d['name']);
        $email = strtolower(sanitize_string($d['email']));
        $phone = sanitize_string($d['phone'] ?? '');
        $country = sanitize_string($d['country'] ?? '');
        $password = (string)$d['password'];
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_response(['message' => 'Invalid email'], 422);
        if (strlen($password) < 8) json_response(['message' => 'Password must be at least 8 characters'], 422);
        $exists = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $exists->execute([$email]);
        if ($exists->fetch()) json_response(['message' => 'Email already registered'], 422);
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (name,email,phone,country,password_hash,status,created_at,updated_at) VALUES (?,?,?,?,?,"active",?,?)');
        $now = now_sql();
        $stmt->execute([$name,$email,$phone,$country,$hash,$now,$now]);
        $userId = (int)$pdo->lastInsertId();
        // assign member role
        $pdo->prepare('INSERT IGNORE INTO roles (name,label,created_at) VALUES ("member","Registered Member",?)')->execute([$now]);
        $roleId = $pdo->query("SELECT id FROM roles WHERE name='member' LIMIT 1")->fetchColumn();
        if ($roleId) $pdo->prepare('INSERT IGNORE INTO user_roles (user_id,role_id,created_at) VALUES (?,?,?)')->execute([$userId,$roleId,$now]);
        $pdo->prepare('INSERT INTO member_profiles (user_id, created_at, updated_at) VALUES (?,?,?)')->execute([$userId,$now,$now]);
        audit_log($pdo, $userId, 'register', 'user', $userId);
        $user = self::userPayload($pdo, $userId);
        $token = jwt_encode(['sub' => $userId, 'email' => $email], app_config()['jwt_secret']);
        json_response(['user' => $user, 'token' => $token], 201);
    }

    public static function login(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Database not configured'], 500);
        $d = get_json_body();
        require_fields($d, ['email','password']);
        $email = strtolower(sanitize_string($d['email']));
        $password = (string)$d['password'];
        $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        if (!$user || !password_verify($password, $user['password_hash'])) {
            json_response(['message' => 'Invalid credentials'], 401);
        }
        if (($user['status'] ?? 'active') !== 'active') json_response(['message' => 'Account is disabled'], 403);
        $pdo->prepare('UPDATE users SET last_login_at=? WHERE id=?')->execute([now_sql(), $user['id']]);
        audit_log($pdo, (int)$user['id'], 'login', 'user', $user['id']);
        $payload = self::userPayload($pdo, (int)$user['id']);
        $token = jwt_encode(['sub' => (int)$user['id'], 'email' => $email], app_config()['jwt_secret']);
        json_response(['user' => $payload, 'token' => $token]);
    }

    public static function logout(?PDO $pdo): void {
        // stateless JWT; client removes token
        json_response(['ok' => true]);
    }

    public static function me(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Database not configured'], 500);
        $user = require_auth($pdo);
        json_response(['user' => $user]);
    }

    public static function forgotPassword(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Database not configured'], 500);
        $d = get_json_body();
        $email = strtolower(sanitize_string($d['email'] ?? ''));
        if ($email && filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $stmt = $pdo->prepare('SELECT id,name,email FROM users WHERE email=? LIMIT 1');
            $stmt->execute([$email]);
            $user = $stmt->fetch();
            if ($user) {
                $token = bin2hex(random_bytes(32));
                $pdo->prepare('INSERT INTO password_resets (user_id, token, expires_at, created_at) VALUES (?,?,?,?)')
                    ->execute([$user['id'], hash('sha256',$token), date('Y-m-d H:i:s', time()+3600), now_sql()]);
                // Email sending would be wired here via SMTP config. We log for admin visibility.
                audit_log($pdo, (int)$user['id'], 'password_reset_requested', 'user', $user['id']);
            }
        }
        json_response(['message' => 'If the account exists, a reset link will be sent.']);
    }

    private static function userPayload(PDO $pdo, int $userId): array {
        $stmt = $pdo->prepare('SELECT id,name,email,phone,country,avatar_url,email_verified_at,status FROM users WHERE id=? LIMIT 1');
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        $roles = $pdo->prepare('SELECT r.name FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=?');
        $roles->execute([$userId]);
        $user['roles'] = array_values(array_map(fn($r)=>$r['name'], $roles->fetchAll()));
        $perms = $pdo->prepare('SELECT p.name FROM permissions p INNER JOIN role_permissions rp ON rp.permission_id=p.id INNER JOIN user_roles ur ON ur.role_id=rp.role_id WHERE ur.user_id=?');
        $perms->execute([$userId]);
        $user['permissions'] = array_values(array_unique(array_map(fn($r)=>$r['name'], $perms->fetchAll())));
        unset($user['password_hash']);
        return $user;
    }
}
