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
        if (!$user || !password_verify($password, $user['password_hash'])) json_response(['message' => 'Invalid credentials'], 401);
        if (($user['status'] ?? 'active') !== 'active') json_response(['message' => 'Account is disabled'], 403);
        $pdo->prepare('UPDATE users SET last_login_at=? WHERE id=?')->execute([now_sql(), $user['id']]);
        audit_log($pdo, (int)$user['id'], 'login', 'user', $user['id']);
        $payload = self::userPayload($pdo, (int)$user['id']);
        $token = jwt_encode(['sub' => (int)$user['id'], 'email' => $email], app_config()['jwt_secret']);
        json_response(['user' => $payload, 'token' => $token]);
    }

    public static function logout(?PDO $pdo): void { json_response(['ok' => true]); }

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
                audit_log($pdo, (int)$user['id'], 'password_reset_requested', 'user', $user['id']);
            }
        }
        json_response(['message' => 'If the account exists, a reset link will be sent.']);
    }

    public static function updateProfile(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Database not configured'], 500);
        $user = require_auth($pdo);
        $d = get_json_body();
        $name = sanitize_string($d['name'] ?? $user['name']);
        $phone = sanitize_string($d['phone'] ?? ($user['phone'] ?? ''));
        $country = sanitize_string($d['country'] ?? ($user['country'] ?? ''));
        $bio = sanitize_string($d['bio'] ?? '');
        $location = sanitize_string($d['location'] ?? '');
        $ministryRole = sanitize_string($d['ministry_role'] ?? '');
        $avatarUrl = trim((string)($d['avatar_url'] ?? ($user['avatar_url'] ?? '')));
        if ($name === '') json_response(['message'=>'Name is required'], 422);
        $now = now_sql();
        $pdo->prepare('UPDATE users SET name=?, phone=?, country=?, avatar_url=?, updated_at=? WHERE id=?')->execute([$name,$phone,$country,$avatarUrl,$now,$user['id']]);
        $pdo->prepare('INSERT INTO member_profiles (user_id,bio,ministry_role,location,created_at,updated_at) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE bio=VALUES(bio), ministry_role=VALUES(ministry_role), location=VALUES(location), updated_at=VALUES(updated_at)')
            ->execute([$user['id'],$bio,$ministryRole,$location,$now,$now]);
        audit_log($pdo, (int)$user['id'], 'profile_updated', 'user', $user['id']);
        json_response(['ok'=>true,'user'=>self::userPayload($pdo, (int)$user['id'])]);
    }

    public static function changePassword(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Database not configured'], 500);
        $user = require_auth($pdo);
        $d = get_json_body();
        $current = (string)($d['current_password'] ?? '');
        $new = (string)($d['new_password'] ?? '');
        if (strlen($new) < 8) json_response(['message'=>'New password must be at least 8 characters'], 422);
        $stmt = $pdo->prepare('SELECT password_hash FROM users WHERE id=? LIMIT 1'); $stmt->execute([$user['id']]);
        $row = $stmt->fetch();
        if (!$row || !password_verify($current, $row['password_hash'])) json_response(['message'=>'Current password is incorrect'], 401);
        $pdo->prepare('UPDATE users SET password_hash=?, updated_at=? WHERE id=?')->execute([password_hash($new, PASSWORD_DEFAULT), now_sql(), $user['id']]);
        audit_log($pdo, (int)$user['id'], 'password_changed', 'user', $user['id']);
        json_response(['ok'=>true,'message'=>'Password updated successfully.']);
    }

    public static function uploadAvatar(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Database not configured'], 500);
        $user = require_auth($pdo);
        if (empty($_FILES['avatar']) || !is_uploaded_file($_FILES['avatar']['tmp_name'])) json_response(['message'=>'No image uploaded'], 422);
        $file = $_FILES['avatar'];
        if (($file['size'] ?? 0) > 5 * 1024 * 1024) json_response(['message'=>'Image too large (max 5MB)'], 422);
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file['tmp_name']);
        $allowed = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','image/gif'=>'gif'];
        if (!isset($allowed[$mime])) json_response(['message'=>'Invalid image type'], 422);
        $dir = __DIR__ . '/../../uploads/avatars';
        if (!is_dir($dir)) mkdir($dir, 0775, true);
        $name = 'avatar_' . (int)$user['id'] . '_' . time() . '.' . $allowed[$mime];
        $dest = $dir . '/' . $name;
        if (!move_uploaded_file($file['tmp_name'], $dest)) json_response(['message'=>'Upload failed'], 500);
        $url = './uploads/avatars/' . $name;
        $pdo->prepare('UPDATE users SET avatar_url=?, updated_at=? WHERE id=?')->execute([$url, now_sql(), $user['id']]);
        json_response(['ok'=>true,'avatar_url'=>$url,'user'=>self::userPayload($pdo,(int)$user['id'])]);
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
        try {
            $p = $pdo->prepare('SELECT bio,ministry_role,location FROM member_profiles WHERE user_id=? LIMIT 1'); $p->execute([$userId]); $prof=$p->fetch();
            if ($prof) { $user['bio']=$prof['bio']; $user['ministry_role']=$prof['ministry_role']; $user['location']=$prof['location']; }
        } catch(Throwable $e) {}
        unset($user['password_hash']);
        return $user;
    }
}
