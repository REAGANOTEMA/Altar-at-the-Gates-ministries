<?php
declare(strict_types=1);

final class AdminUserController {
    private const ADMIN_ROLES = ['super_admin', 'founder', 'executive_director', 'ministry_admin'];
    private const PRIVILEGED_ROLES = ['super_admin', 'founder', 'executive_director', 'board_chair', 'committee_chair', 'assistant_chair', 'ministry_admin'];

    public static function index(?PDO $pdo): void {
        self::requireAdmin($pdo);
        try {
            $users = $pdo->query('SELECT id,name,email,phone,country,status,created_at,last_login_at FROM users ORDER BY id DESC LIMIT 500')->fetchAll();
            $roleQuery = $pdo->prepare('SELECT r.name,r.label FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=? ORDER BY r.label');
            foreach ($users as &$user) {
                $roleQuery->execute([(int)$user['id']]);
                $user['roles'] = $roleQuery->fetchAll(PDO::FETCH_COLUMN);
            }
            unset($user);
            $roles = $pdo->query('SELECT name,label FROM roles ORDER BY label')->fetchAll();
            json_response(['data' => $users, 'roles' => $roles]);
        } catch (Throwable $e) {
            app_log('admin_users_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load user accounts.'], 503);
        }
    }

    public static function create(?PDO $pdo): void {
        $actor = self::requireAdmin($pdo);
        $data = get_json_body();
        $name = trim((string)($data['name'] ?? ''));
        $email = strtolower(trim((string)($data['email'] ?? '')));
        $phone = trim((string)($data['phone'] ?? ''));
        $country = trim((string)($data['country'] ?? ''));
        if ($name === '' || app_mb_strlen($name) < 2 || app_mb_strlen($name) > 180
            || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 180
            || strlen($phone) > 60 || strlen($country) > 120) {
            json_response(['message' => 'Enter a valid name, email, phone, and country.'], 422);
        }
        $roles = self::validatedRoles($pdo, $data['roles'] ?? [], $actor);
        $temporaryPassword = bin2hex(random_bytes(16));
        $now = now_sql();

        try {
            $pdo->beginTransaction();
            $pdo->query("SELECT id FROM roles WHERE name='super_admin' FOR UPDATE")->fetchColumn();
            $stmt = $pdo->prepare('INSERT INTO users (name,email,phone,country,password_hash,status,created_at,updated_at) VALUES (?,?,?,?,?,"active",?,?)');
            $stmt->execute([$name, $email, $phone ?: null, $country ?: null, password_hash($temporaryPassword, PASSWORD_DEFAULT), $now, $now]);
            $userId = (int)$pdo->lastInsertId();
            $requiresPasswordChange = false;
            try {
                $policy = $pdo->prepare('INSERT INTO user_password_policy (user_id,must_change_password,updated_at) VALUES (?,1,?)');
                $policy->execute([$userId, $now]);
                $requiresPasswordChange = true;
            } catch (Throwable $e) {
                app_log('admin_user_policy_unavailable', ['error' => $e->getMessage()]);
            }
            self::replaceRoles($pdo, $userId, $roles, $now);
            $pdo->commit();
            audit_log($pdo, (int)$actor['id'], 'admin_user_created', 'user', (string)$userId, ['roles' => $roles]);
            json_response(['ok' => true, 'id' => $userId, 'temp_password' => $temporaryPassword, 'requires_password_change' => $requiresPasswordChange], 201);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            if ($e instanceof PDOException && (string)$e->getCode() === '23000') {
                json_response(['message' => 'An account already uses this email address.'], 409);
            }
            app_log('admin_user_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to create the account. Confirm the account-security migration is installed.'], 503);
        }
    }

    public static function update(?PDO $pdo, int $userId): void {
        $actor = self::requireAdmin($pdo);
        if ($userId < 1) json_response(['message' => 'Invalid user account.'], 422);
        $data = get_json_body();
        $name = trim((string)($data['name'] ?? ''));
        $email = strtolower(trim((string)($data['email'] ?? '')));
        $phone = trim((string)($data['phone'] ?? ''));
        $country = trim((string)($data['country'] ?? ''));
        $status = (string)($data['status'] ?? '');
        if ($name === '' || app_mb_strlen($name) < 2 || app_mb_strlen($name) > 180
            || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 180
            || strlen($phone) > 60 || strlen($country) > 120
            || !in_array($status, ['active', 'disabled', 'pending'], true)) {
            json_response(['message' => 'Check the name, email, phone, country, and account status.'], 422);
        }
        $roles = self::validatedRoles($pdo, $data['roles'] ?? [], $actor);

        try {
            $pdo->beginTransaction();
            $pdo->query("SELECT id FROM roles WHERE name='super_admin' FOR UPDATE")->fetchColumn();
            $currentStmt = $pdo->prepare('SELECT id,email,status FROM users WHERE id=? FOR UPDATE');
            $currentStmt->execute([$userId]);
            $current = $currentStmt->fetch();
            if (!$current) {
                $pdo->rollBack();
                json_response(['message' => 'User account not found.'], 404);
            }
            if ($userId === (int)$actor['id'] && $status !== 'active') {
                $pdo->rollBack();
                json_response(['message' => 'You cannot disable your own signed-in account.'], 422);
            }
            $duplicate = $pdo->prepare('SELECT id FROM users WHERE email=? AND id<>? LIMIT 1');
            $duplicate->execute([$email, $userId]);
            if ($duplicate->fetchColumn()) {
                $pdo->rollBack();
                json_response(['message' => 'An account already uses this email address.'], 409);
            }

            $currentRoles = self::userRoles($pdo, $userId);
            if (in_array('super_admin', $currentRoles, true)
                && (!in_array('super_admin', $roles, true) || $status !== 'active')) {
                $activeAdmins = (int)$pdo->query(
                    "SELECT COUNT(DISTINCT u.id) FROM users u
                     INNER JOIN user_roles ur ON ur.user_id=u.id
                     INNER JOIN roles r ON r.id=ur.role_id
                     WHERE u.status='active' AND r.name='super_admin'"
                )->fetchColumn();
                if ($activeAdmins <= 1) {
                    $pdo->rollBack();
                    json_response(['message' => 'The last active super administrator cannot be disabled or demoted.'], 409);
                }
            }

            $pdo->prepare('UPDATE users SET name=?,email=?,phone=?,country=?,status=?,updated_at=? WHERE id=?')
                ->execute([$name, $email, $phone ?: null, $country ?: null, $status, now_sql(), $userId]);
            self::replaceRoles($pdo, $userId, $roles, now_sql());
            $pdo->commit();
            audit_log($pdo, (int)$actor['id'], 'admin_user_updated', 'user', (string)$userId, ['roles' => $roles, 'status' => $status]);
            json_response(['ok' => true]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('admin_user_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update this account.'], 503);
        }
    }

    public static function resetPassword(?PDO $pdo, int $userId): void {
        $actor = self::requireAdmin($pdo);
        if ($userId < 1) json_response(['message' => 'Invalid user account.'], 422);
        $temporaryPassword = bin2hex(random_bytes(16));
        $now = now_sql();
        try {
            $pdo->beginTransaction();
            $exists = $pdo->prepare('SELECT id FROM users WHERE id=? FOR UPDATE');
            $exists->execute([$userId]);
            if (!$exists->fetchColumn()) {
                $pdo->rollBack();
                json_response(['message' => 'User account not found.'], 404);
            }
            $pdo->prepare('UPDATE users SET password_hash=?,updated_at=? WHERE id=?')
                ->execute([password_hash($temporaryPassword, PASSWORD_DEFAULT), $now, $userId]);
            $policy = $pdo->prepare(
                'INSERT INTO user_password_policy (user_id,must_change_password,updated_at) VALUES (?,1,?)
                 ON DUPLICATE KEY UPDATE must_change_password=1,updated_at=VALUES(updated_at)'
            );
            $policy->execute([$userId, $now]);
            $pdo->commit();
            audit_log($pdo, (int)$actor['id'], 'admin_user_password_reset', 'user', (string)$userId);
            json_response(['ok' => true, 'temp_password' => $temporaryPassword, 'requires_password_change' => true]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            app_log('admin_user_password_reset_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to reset the password. Confirm the account-security migration is installed.'], 503);
        }
    }

    private static function requireAdmin(?PDO $pdo): array {
        $actor = require_auth($pdo);
        require_role($actor, self::ADMIN_ROLES);
        return $actor;
    }

    private static function validatedRoles(PDO $pdo, $requested, array $actor): array {
        if (!is_array($requested) || count($requested) < 1 || count($requested) > 8) {
            json_response(['message' => 'Choose between one and eight account roles.'], 422);
        }
        $roles = array_values(array_unique(array_filter(array_map(
            static function($role): string { return is_string($role) ? trim($role) : ''; },
            $requested
        ))));
        $known = $pdo->query('SELECT name FROM roles')->fetchAll(PDO::FETCH_COLUMN);
        foreach ($roles as $role) {
            if (!in_array($role, $known, true)) json_response(['message' => 'One or more selected roles are not available.'], 422);
            if (in_array($role, self::PRIVILEGED_ROLES, true)
                && !in_array('super_admin', $actor['roles'] ?? [], true)) {
                json_response(['message' => 'Only a super administrator can assign an executive or administrator role.'], 403);
            }
        }
        return $roles;
    }

    private static function replaceRoles(PDO $pdo, int $userId, array $roles, string $now): void {
        $pdo->prepare('DELETE FROM user_roles WHERE user_id=?')->execute([$userId]);
        $stmt = $pdo->prepare(
            'INSERT INTO user_roles (user_id,role_id,created_at)
             SELECT ?,id,? FROM roles WHERE name=?'
        );
        foreach ($roles as $role) $stmt->execute([$userId, $now, $role]);
    }

    private static function userRoles(PDO $pdo, int $userId): array {
        $stmt = $pdo->prepare('SELECT r.name FROM roles r INNER JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=?');
        $stmt->execute([$userId]);
        return $stmt->fetchAll(PDO::FETCH_COLUMN);
    }
}
