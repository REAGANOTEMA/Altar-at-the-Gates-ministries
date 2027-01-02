<?php
declare(strict_types=1);

class AuthController {
    private static function ensureJwtSecret(): void {
        $secret = (string)(app_config()['jwt_secret'] ?? '');
        if (strlen($secret) < 32 || str_starts_with($secret, 'GENERATE_') || str_contains($secret, 'change-this')) {
            json_response(['message' => 'Sign-in is not configured yet. Please contact the ministry administrator.'], 503);
        }
    }

    private static function ensureRoles(PDO $pdo): void {
        $now = now_sql();
        $roles = [
            ['member','Registered Member'],
            ['super_admin','Super Administrator'],
            ['ministry_admin','Ministry Administrator'],
            ['founder','Founder / Vision Bearer'],
            ['executive_director','Executive Director'],
            ['board_member','Board Member'],
            ['board_chair','Chairman, Board of Directors'],
            ['committee_chair','Executive Committee Chair'],
            ['assistant_chair','Assistant Chairperson'],
            ['national_gate_coordinator','National Gate Coordinator'],
            ['international_gate_coordinator','International Gate Coordinator'],
            ['events_manager','Events Manager'],
            ['missions_manager','Missions Manager'],
            ['daily_word_editor','Daily Word Editor'],
            ['communications_officer','Communications Officer'],
            ['prayer_coordinator','Prayer Coordinator'],
            ['finance_officer','Finance Officer'],
            ['accountant','Accountant'],
            ['media_manager','Media Manager'],
            ['content_editor','Content Editor'],
        ];
        $stmt = $pdo->prepare('INSERT IGNORE INTO roles (name,label,created_at,updated_at) VALUES (?,?,?,?)');
        foreach ($roles as [$name,$label]) {
            try { $stmt->execute([$name,$label,$now,$now]); }
            catch (Throwable $e) { try { $pdo->prepare('INSERT IGNORE INTO roles (name,label,created_at) VALUES (?,?,?)')->execute([$name,$label,$now]); } catch (Throwable $e2) {} }
        }
    }

    public static function register(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Registration service is temporarily unavailable. Please try again later.'], 503);
        self::ensureJwtSecret();
        $d = get_json_body();
        require_fields($d, ['name','email','password']);
        $name = sanitize_string($d['name'] ?? '');
        $email = strtolower(sanitize_string($d['email'] ?? ''));
        $phone = sanitize_string($d['phone'] ?? '');
        $country = sanitize_string($d['country'] ?? '');
        $password = (string)($d['password'] ?? '');
        if ($name === '' || app_mb_strlen($name) < 2) json_response(['message' => 'Please enter your full name.'], 422);
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_response(['message' => 'Please enter a valid email address.'], 422);
        if (strlen($password) < 8) json_response(['message' => 'Password must be at least 8 characters.'], 422);
        if (isset($d['password_confirmation']) && (string)$d['password_confirmation'] !== $password) json_response(['message' => 'Passwords do not match.'], 422);

        $exists = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $exists->execute([$email]);
        if ($exists->fetch()) json_response(['message' => 'An account with this email already exists. Please sign in.'], 409);

        $hash = password_hash($password, PASSWORD_DEFAULT);
        $now = now_sql();
        $stmt = $pdo->prepare('INSERT INTO users (name,email,phone,country,password_hash,status,created_at,updated_at) VALUES (?,?,?,?,?,"active",?,?)');
        $stmt->execute([$name,$email,$phone,$country,$hash,$now,$now]);
        $userId = (int)$pdo->lastInsertId();

        self::ensureRoles($pdo);
        $roleId = $pdo->query("SELECT id FROM roles WHERE name='member' LIMIT 1")->fetchColumn();
        if ($roleId) {
            $pdo->prepare('INSERT IGNORE INTO user_roles (user_id,role_id,created_at) VALUES (?,?,?)')->execute([$userId,$roleId,$now]);
        }
        try {
            $pdo->prepare('INSERT INTO member_profiles (user_id, created_at, updated_at) VALUES (?,?,?)')->execute([$userId,$now,$now]);
        } catch (Throwable $e) { /* profile table optional in some environments */ }

        audit_log($pdo, $userId, 'register', 'user', $userId, ['email' => $email]);
        $user = self::userPayload($pdo, $userId);
        $token = jwt_encode(['sub' => $userId, 'email' => $email], app_config()['jwt_secret']);
        json_response(['user' => $user, 'token' => $token, 'message' => 'Account created successfully.'], 201);
    }

    private static function loginAttemptCount(PDO $pdo, string $identifier, string $ip): ?int {
        try {
            $stmt = $pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE successful=0 AND attempted_at >= DATE_SUB(NOW(), INTERVAL 15 MINUTE) AND (identifier=? OR ip_address=?)');
            $stmt->execute([$identifier, $ip]);
            return (int)$stmt->fetchColumn();
        } catch (Throwable $e) {
            // The additive login_attempts migration is required to activate throttling.
            app_log('login_rate_limit_unavailable', ['error' => $e->getMessage()]);
            return null;
        }
    }

    private static function recordLoginAttempt(PDO $pdo, string $identifier, string $ip, bool $successful): void {
        try {
            $stmt = $pdo->prepare('INSERT INTO login_attempts (identifier,ip_address,attempted_at,successful) VALUES (?,?,?,?)');
            $stmt->execute([$identifier, $ip, now_sql(), $successful ? 1 : 0]);
        } catch (Throwable $e) {
            app_log('login_attempt_record_failed', ['error' => $e->getMessage()]);
        }
    }

    public static function login(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Sign-in service is temporarily unavailable. Please try again later.'], 503);
        self::ensureJwtSecret();
        $d = get_json_body();
        require_fields($d, ['email','password']);
        $email = substr(strtolower(sanitize_string($d['email'] ?? '')), 0, 190);
        $password = (string)($d['password'] ?? '');
        $ip = substr((string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 0, 64);
        $attempts = self::loginAttemptCount($pdo, $email, $ip);
        if ($attempts !== null && $attempts >= 10) {
            header('Retry-After: 900');
            json_response(['message' => 'Too many unsuccessful sign-in attempts. Please wait 15 minutes and try again.'], 429);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            self::recordLoginAttempt($pdo, $email, $ip, false);
            json_response(['message' => 'Invalid email or password.'], 401);
        }
        $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        if (!$user || !password_verify($password, $user['password_hash'])) {
            self::recordLoginAttempt($pdo, $email, $ip, false);
            json_response(['message' => 'Invalid email or password.'], 401);
        }
        if (($user['status'] ?? 'active') !== 'active') json_response(['message' => 'Your account is not active. Please contact the ministry administrator.'], 403);
        self::recordLoginAttempt($pdo, $email, $ip, true);
        $pdo->prepare('UPDATE users SET last_login_at=? WHERE id=?')->execute([now_sql(), $user['id']]);
        audit_log($pdo, (int)$user['id'], 'login', 'user', $user['id']);
        $payload = self::userPayload($pdo, (int)$user['id']);
        $token = jwt_encode(['sub' => (int)$user['id'], 'email' => $email], app_config()['jwt_secret']);
        json_response(['user' => $payload, 'token' => $token]);
    }

    public static function logout(?PDO $pdo): void { json_response(['ok' => true]); }

    public static function me(?PDO $pdo): void {
        $user = require_auth($pdo);
        json_response(['user' => $user]);
    }

    public static function forgotPassword(?PDO $pdo): void {
        if (!$pdo) json_response(['message' => 'Password reset service is temporarily unavailable.'], 503);
        $d = get_json_body();
        $email = strtolower(sanitize_string($d['email'] ?? ''));
        if ($email && filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $stmt = $pdo->prepare('SELECT id,name,email FROM users WHERE email=? LIMIT 1');
            $stmt->execute([$email]);
            $user = $stmt->fetch();
            if ($user) {
                $token = bin2hex(random_bytes(32));
                try {
                    $pdo->prepare('INSERT INTO password_resets (user_id, token, expires_at, created_at) VALUES (?,?,?,?)')
                        ->execute([$user['id'], hash('sha256',$token), date('Y-m-d H:i:s', time()+3600), now_sql()]);
                } catch (Throwable $e) { /* ignore */ }
                audit_log($pdo, (int)$user['id'], 'password_reset_requested', 'user', $user['id']);
                // Email delivery is only attempted if mail is configured; do not claim it was sent.
                $mail = app_config()['mail'] ?? [];
                $configured = !empty($mail['host']) && !empty($mail['user']);
                if ($configured) {
                    app_log('password_reset_requested_mail_configured', ['user_id' => $user['id']]);
                }
            }
        }
        json_response(['message' => 'If an account exists for this email, contact the ministry administrator to complete your password reset.']);
    }

    public static function updateProfile(?PDO $pdo): void {
        $user = require_auth($pdo);
        $d = get_json_body();
        $name = sanitize_string($d['name'] ?? $user['name']);
        $phone = sanitize_string($d['phone'] ?? ($user['phone'] ?? ''));
        $country = sanitize_string($d['country'] ?? ($user['country'] ?? ''));
        $bio = sanitize_string($d['bio'] ?? '');
        $location = sanitize_string($d['location'] ?? '');
        $ministryRole = sanitize_string($d['ministry_role'] ?? '');
        // Avatars are only changed through the upload endpoint; keep a verified value.
        $avatarUrl = app_avatar_url($user['avatar_url'] ?? null);
        if ($name === '') json_response(['message'=>'Name is required'], 422);
        $now = now_sql();
        $pdo->prepare('UPDATE users SET name=?, phone=?, country=?, avatar_url=?, updated_at=? WHERE id=?')->execute([$name,$phone,$country,$avatarUrl,$now,$user['id']]);
        try {
            $pdo->prepare('INSERT INTO member_profiles (user_id,bio,ministry_role,location,created_at,updated_at) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE bio=VALUES(bio), ministry_role=VALUES(ministry_role), location=VALUES(location), updated_at=VALUES(updated_at)')
                ->execute([$user['id'],$bio,$ministryRole,$location,$now,$now]);
        } catch (Throwable $e) {}
        audit_log($pdo, (int)$user['id'], 'profile_updated', 'user', $user['id']);
        json_response(['ok'=>true,'user'=>self::userPayload($pdo, (int)$user['id'])]);
    }

    public static function changePassword(?PDO $pdo): void {
        $user = require_auth($pdo);
        $d = get_json_body();
        $current = (string)($d['current_password'] ?? '');
        $new = (string)($d['new_password'] ?? '');
        if (strlen($new) < 12) json_response(['message'=>'New password must be at least 12 characters.'], 422);
        if ($current !== '' && hash_equals($current, $new)) json_response(['message'=>'Choose a password different from your current password.'], 422);
        $stmt = $pdo->prepare('SELECT password_hash FROM users WHERE id=? LIMIT 1'); $stmt->execute([$user['id']]);
        $row = $stmt->fetch();
        if (!$row || !password_verify($current, $row['password_hash'])) json_response(['message'=>'Current password is incorrect.'], 401);
        $pdo->prepare('UPDATE users SET password_hash=?, updated_at=? WHERE id=?')->execute([password_hash($new, PASSWORD_DEFAULT), now_sql(), $user['id']]);
        try {
            $pdo->prepare(
                'INSERT INTO user_password_policy (user_id,must_change_password,updated_at) VALUES (?,0,?)
                 ON DUPLICATE KEY UPDATE must_change_password=0,updated_at=VALUES(updated_at)'
            )->execute([(int)$user['id'], now_sql()]);
        } catch (Throwable $e) {
            app_log('password_policy_update_failed', ['error' => get_class($e)]);
        }
        audit_log($pdo, (int)$user['id'], 'password_changed', 'user', $user['id']);
        json_response(['ok'=>true,'message'=>'Password updated successfully.']);
    }

    public static function uploadAvatar(?PDO $pdo): void {
        $user = require_auth($pdo);
        if (empty($_FILES['avatar']) || !is_uploaded_file($_FILES['avatar']['tmp_name'])) json_response(['message'=>'No image uploaded.'], 422);
        $file = $_FILES['avatar'];
        if (($file['size'] ?? 0) > 5 * 1024 * 1024) json_response(['message'=>'Image is too large (max 5MB).'], 422);
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($file['tmp_name']);
        $allowed = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
        if (!isset($allowed[$mime])) json_response(['message'=>'Invalid image type. Use JPG, PNG, or WebP.'], 422);
        $uploadConfig = app_config()['uploads'] ?? [];
        $baseDir = rtrim((string)($uploadConfig['path'] ?? (__DIR__ . '/../storage/uploads')), '/\\');
        $dir = $baseDir . '/avatars';
        if (!is_dir($dir) && !@mkdir($dir, 0775, true) && !is_dir($dir)) { app_log('avatar_dir_create_failed', ['dir' => $dir]); json_response(['message'=>'Upload storage is not writable. Please contact support.'], 503); }
        $name = 'avatar_' . (int)$user['id'] . '_' . time() . '.' . $allowed[$mime];
        $dest = $dir . '/' . $name;
        if (!move_uploaded_file($file['tmp_name'], $dest)) { app_log('avatar_move_failed', ['dir' => $dir, 'writable' => is_writable($dir)]); json_response(['message'=>'Upload failed. Please try again.'], 500); }
        $url = rtrim((string)($uploadConfig['url'] ?? '/backend/storage/uploads'), '/') . '/avatars/' . rawurlencode($name);
        $pdo->prepare('UPDATE users SET avatar_url=?, updated_at=? WHERE id=?')->execute([$url, now_sql(), $user['id']]);
        audit_log($pdo, (int)$user['id'], 'avatar_uploaded', 'user', $user['id']);
        json_response(['ok'=>true,'avatar_url'=>$url,'user'=>self::userPayload($pdo,(int)$user['id'])]);
    }

    private static function userPayload(PDO $pdo, int $userId): array {
        $stmt = $pdo->prepare('SELECT id,name,email,phone,country,avatar_url,email_verified_at,status FROM users WHERE id=? LIMIT 1');
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        if (!$user) return [];
        $user['avatar_url'] = app_avatar_url($user['avatar_url'] ?? null);
        try {
            $policy = $pdo->prepare('SELECT must_change_password FROM user_password_policy WHERE user_id=? LIMIT 1');
            $policy->execute([$userId]);
            $user['must_change_password'] = (bool)$policy->fetchColumn();
        } catch (Throwable $e) {
            $user['must_change_password'] = false;
        }
        try {
            $roles = $pdo->prepare('SELECT r.name FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=?');
            $roles->execute([$userId]);
            $user['roles'] = array_values(array_map(function($r){ return $r['name']; }, $roles->fetchAll()));
        } catch (Throwable $e) { $user['roles'] = ['member']; }
        if (empty($user['roles'])) $user['roles'] = ['member'];
        try {
            $perms = $pdo->prepare('SELECT p.name FROM permissions p INNER JOIN role_permissions rp ON rp.permission_id=p.id INNER JOIN user_roles ur ON ur.role_id=rp.role_id WHERE ur.user_id=?');
            $perms->execute([$userId]);
            $user['permissions'] = array_values(array_unique(array_map(function($r){ return $r['name']; }, $perms->fetchAll())));
        } catch (Throwable $e) { $user['permissions'] = []; }
        try {
            $p = $pdo->prepare('SELECT bio,ministry_role,location FROM member_profiles WHERE user_id=? LIMIT 1'); $p->execute([$userId]); $prof=$p->fetch();
            if ($prof) { $user['bio']=$prof['bio']; $user['ministry_role']=$prof['ministry_role']; $user['location']=$prof['location']; }
        } catch(Throwable $e) {}
        unset($user['password_hash']);
        return $user;
    }
}
