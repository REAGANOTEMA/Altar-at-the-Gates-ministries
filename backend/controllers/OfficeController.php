<?php
declare(strict_types=1);

/**
 * Ministry office dashboards and department management.
 * Offices: Vision Bearer (founder), Chairman Board of Directors (board_chair),
 * Chairman Executive Committee (committee_chair), Finance Office (finance_officer).
 */
final class OfficeController {
    public const ALL_ADMIN_ROLES = [
        'super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair',
        'ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager',
        'daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor',
    ];

    private const OFFICE_ROLES = ['founder','board_chair','committee_chair','finance_officer'];

    private const ROLE_LABELS = [
        'super_admin' => 'Super Administrator',
        'founder' => 'Founder / Vision Bearer',
        'executive_director' => 'Executive Director',
        'board_member' => 'Board Member',
        'board_chair' => 'Chairman, Board of Directors',
        'committee_chair' => 'Executive Committee Chair',
        'assistant_chair' => 'Assistant Chairperson',
        'ministry_admin' => 'Ministry Administrator',
        'national_gate_coordinator' => 'National Gate Coordinator',
        'international_gate_coordinator' => 'International Gate Coordinator',
        'events_manager' => 'Events Manager',
        'missions_manager' => 'Missions Manager',
        'daily_word_editor' => 'Daily Word Editor',
        'communications_officer' => 'Communications Officer',
        'prayer_coordinator' => 'Prayer Coordinator',
        'finance_officer' => 'Finance Officer',
        'accountant' => 'Accountant',
        'media_manager' => 'Media Manager',
        'content_editor' => 'Content Editor',
        'member' => 'Member',
    ];

    private const DEPARTMENT_MODULES = [
        'national-gates' => ['label' => 'National Gates', 'path' => '/admin/website?section=national-gates', 'table' => 'national_gates', 'db' => 'website', 'noun' => 'gates'],
        'international-gates' => ['label' => 'International Gates', 'path' => '/admin/website?section=international-gates', 'table' => 'international_gates', 'db' => 'website', 'noun' => 'gates'],
        'events' => ['label' => 'Events', 'path' => '/admin/events', 'table' => 'events', 'db' => 'website', 'noun' => 'events'],
        'missions' => ['label' => 'Missions', 'path' => '/admin/website?section=missions', 'table' => 'missions', 'db' => 'website', 'noun' => 'missions'],
        'daily-word' => ['label' => 'Daily Word', 'path' => '/admin/daily-words', 'table' => 'daily_words', 'db' => 'website', 'noun' => 'devotionals'],
        'communications' => ['label' => 'Communications', 'path' => '/admin/messages', 'table' => 'contact_inquiries', 'db' => 'system', 'noun' => 'messages'],
        'prayer' => ['label' => 'Prayer', 'path' => '/admin/messages', 'table' => 'prayer_requests', 'db' => 'system', 'noun' => 'requests'],
        'finance' => ['label' => 'Finance', 'path' => '/admin/donations', 'table' => 'donations', 'db' => 'system', 'noun' => 'giving requests'],
        'media' => ['label' => 'Media', 'path' => '/admin/website?section=media', 'table' => 'media_library', 'db' => 'website', 'noun' => 'media items'],
        'content' => ['label' => 'Content', 'path' => '/admin/website?section=profile', 'table' => 'leadership_members', 'db' => 'website', 'noun' => 'profiles & pages'],
    ];

    private const DEPARTMENT_ROLES = [
        'national-gates' => ['national_gate_coordinator'],
        'international-gates' => ['international_gate_coordinator'],
        'events' => ['events_manager'],
        'missions' => ['missions_manager'],
        'daily-word' => ['daily_word_editor'],
        'communications' => ['communications_officer'],
        'prayer' => ['prayer_coordinator'],
        'finance' => ['finance_officer','accountant'],
        'media' => ['media_manager'],
        'content' => ['content_editor'],
    ];

    private const OFFICE_MODULES = [
        'website' => ['label' => 'Manage Website', 'description' => 'Profile, hero slides, gates, missions, leadership, testimonies, announcements and media.', 'path' => '/admin/website'],
        'departments' => ['label' => 'Departments', 'description' => 'Manage departments, teams and their website modules.', 'path' => '/admin/departments'],
        'events' => ['label' => 'Events', 'description' => 'Create, update and publish ministry gatherings.', 'path' => '/admin/events'],
        'daily-words' => ['label' => 'Daily Words', 'description' => 'Publish and archive daily devotionals.', 'path' => '/admin/daily-words'],
        'donations' => ['label' => 'Giving & Finance', 'description' => 'Review giving requests and record verified responses.', 'path' => '/admin/donations'],
        'messages' => ['label' => 'Messages & Prayer', 'description' => 'Respond to contact messages and prayer requests.', 'path' => '/admin/messages'],
        'users' => ['label' => 'Users & Roles', 'description' => 'Manage office accounts and role assignments.', 'path' => '/admin/users'],
        'settings' => ['label' => 'System Settings', 'description' => 'Ministry configuration and deployment reference.', 'path' => '/admin/settings'],
        'chatbot' => ['label' => 'Chatbot', 'description' => 'Manage the website assistant knowledge base.', 'path' => '/admin/chatbot'],
    ];

    private const MODULE_ROLES = [
        'website' => self::ALL_ADMIN_ROLES,
        'departments' => self::ALL_ADMIN_ROLES,
        'events' => self::ALL_ADMIN_ROLES,
        'daily-words' => self::ALL_ADMIN_ROLES,
        'donations' => ['super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair','ministry_admin','finance_officer','accountant'],
        'messages' => ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','assistant_chair','communications_officer','prayer_coordinator'],
        'users' => ['super_admin','founder','executive_director','ministry_admin'],
        'settings' => ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','finance_officer'],
        'chatbot' => ['super_admin','founder','executive_director','ministry_admin','communications_officer','media_manager','content_editor'],
    ];

    private const OFFICE_METRICS = [
        'founder' => ['users','departments','donations_total','events','daily_words','messages','prayer_requests','missions'],
        'board_chair' => ['departments','users','donations_total','events','daily_words','messages','prayer_requests','testimonies'],
        'committee_chair' => ['departments','events','daily_words','missions','donations_pending','prayer_requests','messages','gates'],
        'finance_officer' => ['donations_total','donations_completed','donations_pending','donations_count','finance_team','events','daily_words','media'],
        'administration' => ['users','departments','donations_total','events','daily_words','messages','prayer_requests','missions'],
    ];

    public static function officeForRoles(array $roles): ?array {
        foreach (['founder','board_chair','committee_chair','finance_officer'] as $role) {
            if (in_array($role, $roles, true)) return self::officeConfig($role);
        }
        if (array_intersect($roles, ['super_admin','executive_director','ministry_admin'])) {
            return [
                'key' => 'administration',
                'role' => 'ministry_admin',
                'role_label' => 'Ministry Administration',
                'title' => 'Ministry Administration',
                'subtitle' => 'Executive oversight of ministry operations, website content and departments.',
                'scope' => 'all',
                'accent' => 'midnight',
            ];
        }
        $role = (string)($roles[0] ?? 'member');
        $label = self::ROLE_LABELS[$role] ?? ucwords(str_replace('_', ' ', $role));
        $scope = [];
        foreach (self::DEPARTMENT_ROLES as $slug => $deptRoles) {
            if (in_array($role, $deptRoles, true)) $scope[] = $slug;
        }
        if ($role === 'content_editor') $scope = ['content','media','daily-word'];
        if (in_array($role, ['board_member','assistant_chair'], true)) $scope = 'all';
        return [
            'key' => $role,
            'role' => $role,
            'role_label' => $label,
            'title' => $label . ' Dashboard',
            'subtitle' => 'Your ministry workspace for content, department and reporting tasks.',
            'scope' => $scope ?: 'all',
            'accent' => 'midnight',
        ];
    }

    private static function officeConfig(string $role): array {
        $configs = [
            'founder' => [
                'key' => 'vision_bearer',
                'title' => "Vision Bearer's Office",
                'subtitle' => 'Spiritual oversight, ministry vision and governance across every department and the public website.',
                'scope' => 'all',
                'accent' => 'gold',
            ],
            'board_chair' => [
                'key' => 'board_chair',
                'title' => 'Chairman, Board of Directors',
                'subtitle' => 'Board governance, accountability and oversight of ministry departments and website content.',
                'scope' => 'all',
                'accent' => 'midnight',
            ],
            'committee_chair' => [
                'key' => 'committee_chair',
                'title' => 'Chairman, Executive Committee',
                'subtitle' => 'Executive committee leadership of ministry programmes, departments and website content.',
                'scope' => 'all',
                'accent' => 'burgundy',
            ],
            'finance_officer' => [
                'key' => 'finance_office',
                'title' => 'Finance Office',
                'subtitle' => 'Giving requests, financial stewardship, the Finance department and finance-related website content.',
                'scope' => ['finance'],
                'accent' => 'emerald',
            ],
        ];
        $base = $configs[$role];
        $base['role'] = $role;
        $base['role_label'] = self::ROLE_LABELS[$role] ?? $role;
        return $base;
    }

    private static function hasAnyRole(array $user, array $roles): bool {
        return (bool)array_intersect($roles, $user['roles'] ?? []);
    }

    public static function canManageAllDepartments(array $user): bool {
        return self::hasAnyRole($user, ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','assistant_chair']);
    }

    public static function canManageDepartment(array $user, string $slug): bool {
        if (self::canManageAllDepartments($user)) return true;
        return $slug === 'finance' && in_array('finance_officer', $user['roles'] ?? [], true);
    }

    private static function requestedOffice(array $roles): array {
        $office = self::officeForRoles($roles);
        if ($office !== null) return $office;
        return [
            'key' => 'administration', 'role' => 'member', 'role_label' => 'Ministry Office', 'title' => 'Ministry Dashboard',
            'subtitle' => 'Your ministry workspace.', 'scope' => 'all', 'accent' => 'midnight',
        ];
    }

    private static function scopeSlugs(array $office): array {
        return $office['scope'] === 'all' ? array_keys(self::DEPARTMENT_MODULES) : $office['scope'];
    }

    private static function modulesFor(array $user): array {
        $modules = [];
        foreach (self::MODULE_ROLES as $key => $roles) {
            if (!self::hasAnyRole($user, $roles)) continue;
            $modules[] = array_merge(['key' => $key], self::OFFICE_MODULES[$key]);
        }
        return $modules;
    }

    private static function safeCount(?PDO $pdo, string $sql, array $params = []): ?int {
        if (!$pdo) return null;
        try {
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $value = $stmt->fetchColumn();
            return $value === false || $value === null ? null : (int)$value;
        } catch (Throwable $e) {
            return null;
        }
    }

    private static function safeScalar(?PDO $pdo, string $sql, array $params = []): ?float {
        if (!$pdo) return null;
        try {
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $value = $stmt->fetchColumn();
            return $value === false || $value === null ? null : (float)$value;
        } catch (Throwable $e) {
            return null;
        }
    }

    private static function allUsersByRole(?PDO $systemPdo): array {
        if (!$systemPdo) return [];
        try {
            $rows = $systemPdo->query(
                "SELECT u.id,u.name,u.email,u.status,u.last_login_at,r.name AS role,r.label AS role_label
                 FROM users u INNER JOIN user_roles ur ON ur.user_id=u.id INNER JOIN roles r ON r.id=ur.role_id
                 ORDER BY u.name ASC"
            )->fetchAll();
            return $rows ?: [];
        } catch (Throwable $e) {
            return [];
        }
    }

    private static function teamForDepartment(string $slug, array $usersByRole): array {
        $team = [];
        foreach (self::DEPARTMENT_ROLES[$slug] ?? [] as $role) {
            foreach ($usersByRole[$role] ?? [] as $member) $team[] = $member;
        }
        return $team;
    }

    private static function contentCountFor(string $slug, ?PDO $systemPdo, ?PDO $websitePdo): ?int {
        $module = self::DEPARTMENT_MODULES[$slug] ?? null;
        if (!$module) return null;
        $pdo = $module['db'] === 'system' ? $systemPdo : $websitePdo;
        return self::safeCount($pdo, 'SELECT COUNT(*) FROM `' . $module['table'] . '`');
    }

    public static function buildDepartments(?PDO $systemPdo, ?PDO $websitePdo, array $user): array {
        if (!$systemPdo && !$websitePdo) return [];
        $rows = [];
        foreach ([$systemPdo, $websitePdo] as $pdo) {
            if (!$pdo) continue;
            try {
                $rows = $pdo->query('SELECT id,name,slug,sort_order,is_active,created_at,updated_at FROM departments ORDER BY sort_order ASC, id ASC')->fetchAll();
                break;
            } catch (Throwable $e) {
                app_log('departments_read_failed', ['error' => get_class($e)]);
            }
        }
        $usersByRole = [];
        foreach (self::allUsersByRole($systemPdo) as $account) {
            $usersByRole[$account['role']][] = [
                'id' => (int)$account['id'],
                'name' => $account['name'],
                'email' => $account['email'],
                'status' => $account['status'],
                'role' => $account['role'],
                'role_label' => $account['role_label'],
                'last_login_at' => $account['last_login_at'] ?? null,
            ];
        }
        $items = [];
        foreach ($rows as $row) {
            $slug = (string)$row['slug'];
            $module = self::DEPARTMENT_MODULES[$slug] ?? null;
            $team = self::teamForDepartment($slug, $usersByRole);
            $items[] = [
                'id' => (int)$row['id'],
                'name' => $row['name'],
                'slug' => $slug,
                'sort_order' => (int)$row['sort_order'],
                'is_active' => (bool)$row['is_active'],
                'updated_at' => $row['updated_at'] ?? null,
                'module' => $module ? ['label' => $module['label'], 'path' => $module['path'], 'noun' => $module['noun']] : null,
                'content_count' => self::contentCountFor($slug, $systemPdo, $websitePdo),
                'team' => $team,
                'team_roles' => self::DEPARTMENT_ROLES[$slug] ?? [],
                'can_manage' => self::canManageDepartment($user, $slug),
            ];
        }
        return $items;
    }

    private static function chairs(?PDO $systemPdo, ?PDO $websitePdo): array {
        foreach ([$systemPdo, $websitePdo] as $pdo) {
            if (!$pdo) continue;
            try {
                $rows = $pdo->query('SELECT id,name,role_name,sort_order,is_active FROM chairs ORDER BY sort_order ASC, id ASC')->fetchAll();
                return array_map(static function(array $row): array {
                    return [
                        'id' => (int)$row['id'],
                        'name' => $row['name'],
                        'role_name' => $row['role_name'],
                        'role_label' => self::ROLE_LABELS[$row['role_name']] ?? $row['role_name'],
                        'sort_order' => (int)$row['sort_order'],
                        'is_active' => (bool)$row['is_active'],
                    ];
                }, $rows ?: []);
            } catch (Throwable $e) { /* try next database */ }
        }
        return [];
    }

    public static function officeOverview(?PDO $systemPdo, ?PDO $websitePdo): void {
        $user = require_auth($systemPdo);
        require_role($user, self::ALL_ADMIN_ROLES);
        $roles = $user['roles'] ?? [];
        $office = self::requestedOffice($roles);
        $scopeSlugs = self::scopeSlugs($office);
        $modules = self::modulesFor($user);
        $moduleKeys = array_column($modules, 'key');

        $allDepartments = self::buildDepartments($systemPdo, $websitePdo, $user);
        $departments = array_values(array_filter($allDepartments, static function(array $dept) use ($scopeSlugs): bool {
            return in_array($dept['slug'], $scopeSlugs, true);
        }));

        $donationsAllowed = in_array('donations', $moduleKeys, true);
        $messagesAllowed = in_array('messages', $moduleKeys, true);
        $usersAllowed = in_array('users', $moduleKeys, true);

        $financeSlugs = [];
        foreach ($departments as $dept) $financeSlugs[$dept['slug']] = $dept;

        $donationsTotal = $donationsAllowed ? self::safeScalar($systemPdo, "SELECT COALESCE(SUM(amount),0) FROM donations WHERE status='completed'") : null;
        $donationsCount = $donationsAllowed ? self::safeCount($systemPdo, 'SELECT COUNT(*) FROM donations') : null;
        $donationsCompleted = $donationsAllowed ? self::safeCount($systemPdo, "SELECT COUNT(*) FROM donations WHERE status IN ('completed','payment_confirmed')") : null;
        $donationsPending = $donationsAllowed ? self::safeCount($systemPdo, "SELECT COUNT(*) FROM donations WHERE status NOT IN ('completed','payment_confirmed','cancelled','failed')") : null;

        $financeTeamCount = 0;
        foreach (self::DEPARTMENT_ROLES['finance'] as $role) {
            foreach (self::allUsersByRole($systemPdo) as $account) {
                if ($account['role'] === $role) $financeTeamCount++;
            }
        }

        $metricCandidates = [
            'users' => ['key' => 'users', 'label' => 'Members & Accounts', 'value' => self::safeCount($systemPdo, 'SELECT COUNT(*) FROM users'), 'format' => 'number', 'hint' => 'registered accounts'],
            'departments' => ['key' => 'departments', 'label' => 'Departments', 'value' => count(array_filter($departments, static function(array $d): bool { return $d['is_active']; })), 'format' => 'number', 'hint' => count($departments) . ' in office scope'],
            'donations_total' => ['key' => 'donations_total', 'label' => 'Confirmed Giving', 'value' => $donationsTotal === null ? null : round($donationsTotal, 2), 'format' => 'money', 'currency' => 'UGX', 'hint' => 'completed giving'],
            'donations_completed' => ['key' => 'donations_completed', 'label' => 'Completed / Confirmed', 'value' => $donationsCompleted, 'format' => 'number', 'hint' => 'verified gifts'],
            'donations_pending' => ['key' => 'donations_pending', 'label' => 'Open Giving Requests', 'value' => $donationsPending, 'format' => 'number', 'hint' => 'awaiting follow-up'],
            'donations_count' => ['key' => 'donations_count', 'label' => 'All Giving Requests', 'value' => $donationsCount, 'format' => 'number', 'hint' => 'total records'],
            'finance_team' => ['key' => 'finance_team', 'label' => 'Finance Team', 'value' => $financeTeamCount, 'format' => 'number', 'hint' => 'finance & accounts officers'],
            'events' => ['key' => 'events', 'label' => 'Events', 'value' => self::safeCount($websitePdo, 'SELECT COUNT(*) FROM events'), 'format' => 'number', 'hint' => self::safeCount($websitePdo, 'SELECT COUNT(*) FROM events WHERE is_published=1') . ' published'],
            'daily_words' => ['key' => 'daily_words', 'label' => 'Daily Words', 'value' => self::safeCount($websitePdo, 'SELECT COUNT(*) FROM daily_words'), 'format' => 'number', 'hint' => self::safeCount($websitePdo, "SELECT COUNT(*) FROM daily_words WHERE status='published'") . ' published'],
            'missions' => ['key' => 'missions', 'label' => 'Missions', 'value' => self::safeCount($websitePdo, 'SELECT COUNT(*) FROM missions'), 'format' => 'number', 'hint' => 'mission records'],
            'gates' => ['key' => 'gates', 'label' => 'Gates', 'value' => (self::safeCount($websitePdo, 'SELECT COUNT(*) FROM national_gates') ?? 0) + (self::safeCount($websitePdo, 'SELECT COUNT(*) FROM international_gates') ?? 0), 'format' => 'number', 'hint' => 'national & international'],
            'media' => ['key' => 'media', 'label' => 'Media Library', 'value' => self::safeCount($websitePdo, 'SELECT COUNT(*) FROM media_library'), 'format' => 'number', 'hint' => 'uploaded assets'],
            'messages' => ['key' => 'messages', 'label' => 'Contact Messages', 'value' => $messagesAllowed ? self::safeCount($systemPdo, 'SELECT COUNT(*) FROM contact_inquiries') : null, 'format' => 'number', 'hint' => $messagesAllowed ? (self::safeCount($systemPdo, "SELECT COUNT(*) FROM contact_inquiries WHERE status='new'") ?? 0) . ' new' : ''],
            'prayer_requests' => ['key' => 'prayer_requests', 'label' => 'Prayer Requests', 'value' => $messagesAllowed ? self::safeCount($systemPdo, 'SELECT COUNT(*) FROM prayer_requests') : null, 'format' => 'number', 'hint' => $messagesAllowed ? (self::safeCount($systemPdo, "SELECT COUNT(*) FROM prayer_requests WHERE status='new'") ?? 0) . ' new' : ''],
            'testimonies' => ['key' => 'testimonies', 'label' => 'Testimonies', 'value' => self::safeCount($websitePdo, 'SELECT COUNT(*) FROM testimonies'), 'format' => 'number', 'hint' => self::safeCount($websitePdo, "SELECT COUNT(*) FROM testimonies WHERE status='approved'") . ' approved'],
        ];
        $metricKeys = self::OFFICE_METRICS[$office['key']] ?? self::OFFICE_METRICS['administration'];
        $highlights = [];
        foreach ($metricKeys as $key) {
            if (!isset($metricCandidates[$key])) continue;
            $item = $metricCandidates[$key];
            if ($item['value'] === null) continue;
            $highlights[] = $item;
        }

        $recentActivity = [];
        if ($systemPdo) {
            try {
                $stmt = $systemPdo->query(
                    "SELECT a.id,a.user_id,a.action,a.entity,a.entity_id,a.meta_json,a.created_at,u.name AS user_name
                     FROM audit_logs a LEFT JOIN users u ON u.id=a.user_id
                     ORDER BY a.id DESC LIMIT 15"
                );
                $recentActivity = $stmt->fetchAll() ?: [];
                foreach ($recentActivity as &$entry) {
                    $entry['id'] = (int)$entry['id'];
                    $entry['user_id'] = $entry['user_id'] === null ? null : (int)$entry['user_id'];
                }
                unset($entry);
            } catch (Throwable $e) { $recentActivity = []; }
        }

        $recentDonations = null;
        if ($donationsAllowed && $systemPdo) {
            try {
                $recentDonations = $systemPdo->query('SELECT id,donor_name,email,amount,currency,purpose,status,created_at FROM donations ORDER BY id DESC LIMIT 6')->fetchAll() ?: [];
            } catch (Throwable $e) { $recentDonations = []; }
        }
        $recentMessages = null;
        if ($messagesAllowed && $systemPdo) {
            try {
                $recentMessages = $systemPdo->query('SELECT id,name,email,subject,category,status,created_at FROM contact_inquiries ORDER BY id DESC LIMIT 6')->fetchAll() ?: [];
            } catch (Throwable $e) { $recentMessages = []; }
        }
        $recentPrayers = null;
        if ($messagesAllowed && $systemPdo) {
            try {
                $recentPrayers = $systemPdo->query('SELECT id,name,category,status,created_at FROM prayer_requests ORDER BY id DESC LIMIT 6')->fetchAll() ?: [];
            } catch (Throwable $e) { $recentPrayers = []; }
        }

        $team = [];
        $seenTeam = [];
        foreach ($departments as $dept) {
            foreach ($dept['team'] as $member) {
                if (isset($seenTeam[$member['id']])) continue;
                $seenTeam[$member['id']] = true;
                $team[] = $member;
            }
        }

        $office['manages_all_departments'] = self::canManageAllDepartments($user);
        $office['department_slugs'] = array_map(static function(array $d): string { return $d['slug']; }, $departments);

        json_response([
            'office' => $office,
            'highlights' => $highlights,
            'modules' => $modules,
            'departments' => $departments,
            'team' => $team,
            'recent_activity' => $recentActivity,
            'recent_donations' => $recentDonations,
            'recent_messages' => $recentMessages,
            'recent_prayers' => $recentPrayers,
            'user' => $user,
        ]);
    }

    public static function departments(?PDO $systemPdo, ?PDO $websitePdo): void {
        $user = require_auth($systemPdo);
        require_role($user, self::ALL_ADMIN_ROLES);
        $items = self::buildDepartments($systemPdo, $websitePdo, $user);
        $offices = [];
        foreach (self::OFFICE_ROLES as $role) {
            $config = self::officeConfig($role);
            $offices[] = [
                'key' => $config['key'],
                'role' => $role,
                'title' => $config['title'],
                'role_label' => $config['role_label'],
                'accent' => $config['accent'],
                'scope' => $config['scope'],
                'manages_all' => $config['scope'] === 'all',
            ];
        }
        json_response([
            'data' => $items,
            'offices' => $offices,
            'chairs' => self::chairs($systemPdo, $websitePdo),
            'can_manage_all' => self::canManageAllDepartments($user),
            'can_manage_finance' => self::canManageDepartment($user, 'finance'),
        ]);
    }

    public static function createDepartment(?PDO $systemPdo): void {
        $user = require_auth($systemPdo);
        require_role($user, ['super_admin','founder','executive_director','ministry_admin','board_chair','committee_chair','assistant_chair']);
        if (!$systemPdo) json_response(['message' => 'Database not configured'], 503);
        $d = get_json_body();
        $name = trim((string)($d['name'] ?? ''));
        $slug = slugify((string)($d['slug'] ?? '')) ?: slugify($name);
        $sortOrder = isset($d['sort_order']) && $d['sort_order'] !== '' ? (int)$d['sort_order'] : 100;
        $isActive = array_key_exists('is_active', $d) ? (filter_var($d['is_active'], FILTER_VALIDATE_BOOLEAN) ? 1 : 0) : 1;
        if ($name === '' || app_mb_strlen($name) > 120) json_response(['message' => 'Enter a department name (max 120 characters).'], 422);
        if ($slug === '' || strlen($slug) > 120) json_response(['message' => 'Enter a valid department slug.'], 422);
        if ($sortOrder < 0 || $sortOrder > 9999) json_response(['message' => 'Sort order must be between 0 and 9999.'], 422);
        try {
            $duplicate = $systemPdo->prepare('SELECT id FROM departments WHERE slug=? LIMIT 1');
            $duplicate->execute([$slug]);
            if ($duplicate->fetchColumn()) json_response(['message' => 'A department already uses this slug.'], 409);
            $now = now_sql();
            $stmt = $systemPdo->prepare('INSERT INTO departments (name,slug,sort_order,is_active,created_at,updated_at) VALUES (?,?,?,?,?,?)');
            $stmt->execute([$name, $slug, $sortOrder, $isActive, $now, $now]);
            $id = (int)$systemPdo->lastInsertId();
            audit_log($systemPdo, (int)$user['id'], 'department_created', 'department', (string)$id, ['name' => $name, 'slug' => $slug]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Department created.'], 201);
        } catch (Throwable $e) {
            app_log('department_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to create the department.'], 503);
        }
    }

    public static function updateDepartment(?PDO $systemPdo, int $departmentId): void {
        $user = require_auth($systemPdo);
        require_role($user, self::ALL_ADMIN_ROLES);
        if (!$systemPdo) json_response(['message' => 'Database not configured'], 503);
        if ($departmentId < 1) json_response(['message' => 'Invalid department.'], 422);
        try {
            $stmt = $systemPdo->prepare('SELECT id,name,slug,sort_order,is_active FROM departments WHERE id=? LIMIT 1');
            $stmt->execute([$departmentId]);
            $current = $stmt->fetch();
            if (!$current) json_response(['message' => 'Department not found.'], 404);
            $slug = (string)$current['slug'];
            if (!self::canManageDepartment($user, $slug)) json_response(['message' => 'You can only manage departments assigned to your office.'], 403);
            $d = get_json_body();
            $name = array_key_exists('name', $d) ? trim((string)$d['name']) : (string)$current['name'];
            $sortOrder = array_key_exists('sort_order', $d) && $d['sort_order'] !== '' ? (int)$d['sort_order'] : (int)$current['sort_order'];
            $isActive = array_key_exists('is_active', $d) ? (filter_var($d['is_active'], FILTER_VALIDATE_BOOLEAN) ? 1 : 0) : (int)$current['is_active'];
            if ($name === '' || app_mb_strlen($name) > 120) json_response(['message' => 'Enter a department name (max 120 characters).'], 422);
            if ($sortOrder < 0 || $sortOrder > 9999) json_response(['message' => 'Sort order must be between 0 and 9999.'], 422);
            $systemPdo->prepare('UPDATE departments SET name=?,sort_order=?,is_active=?,updated_at=? WHERE id=?')
                ->execute([$name, $sortOrder, $isActive, now_sql(), $departmentId]);
            audit_log($systemPdo, (int)$user['id'], 'department_updated', 'department', (string)$departmentId, ['name' => $name, 'sort_order' => $sortOrder, 'is_active' => (bool)$isActive]);
            json_response(['ok' => true, 'id' => $departmentId, 'message' => 'Department updated.']);
        } catch (Throwable $e) {
            app_log('department_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the department.'], 503);
        }
    }

    public static function activity(?PDO $systemPdo): void {
        $user = require_auth($systemPdo);
        require_role($user, self::ALL_ADMIN_ROLES);
        $rows = [];
        if ($systemPdo) {
            $limit = isset($_GET['limit']) ? max(1, min(100, (int)$_GET['limit'])) : 30;
            try {
                $stmt = $systemPdo->query(
                    "SELECT a.id,a.user_id,a.action,a.entity,a.entity_id,a.meta_json,a.created_at,u.name AS user_name
                     FROM audit_logs a LEFT JOIN users u ON u.id=a.user_id ORDER BY a.id DESC LIMIT {$limit}"
                );
                $rows = $stmt->fetchAll() ?: [];
                foreach ($rows as &$entry) {
                    $entry['id'] = (int)$entry['id'];
                    $entry['user_id'] = $entry['user_id'] === null ? null : (int)$entry['user_id'];
                }
                unset($entry);
            } catch (Throwable $e) { $rows = []; }
        }
        json_response(['data' => $rows]);
    }
}
