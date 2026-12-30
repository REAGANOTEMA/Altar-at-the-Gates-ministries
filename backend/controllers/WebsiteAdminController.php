<?php
declare(strict_types=1);

/**
 * Website content management for authorised ministry offices.
 * Records are never hard-deleted: archive/unpublish/deactivate keeps history.
 */
final class WebsiteAdminController {
    private const ROLES = [
        'super_admin','founder','executive_director','board_member','board_chair','committee_chair','assistant_chair',
        'ministry_admin','national_gate_coordinator','international_gate_coordinator','events_manager','missions_manager',
        'daily_word_editor','communications_officer','prayer_coordinator','finance_officer','accountant','media_manager','content_editor',
    ];

    private static function requireAdmin(?PDO $systemPdo, array $roles = self::ROLES): array {
        $user = require_auth($systemPdo);
        require_role($user, $roles);
        return $user;
    }

    private static function requireWebsite(?PDO $websitePdo): void {
        if (!$websitePdo) json_response(['message' => 'Website content storage is unavailable.'], 503);
    }

    private static function audit(?PDO $systemPdo, array $user, string $action, string $entity, $id, array $meta = []): void {
        if ($systemPdo) audit_log($systemPdo, (int)$user['id'], $action, $entity, $id !== null ? (string)$id : null, $meta);
    }

    private static function notifyRoles(?PDO $systemPdo, array $roles, string $type, string $title, string $body, ?string $link = null): void {
        if (!$systemPdo) return;
        $now = now_sql();
        try {
            $stmt = $systemPdo->prepare("INSERT INTO notifications (role_name,type,title,body,link,is_read,created_at) VALUES (?,?,?,?,?,0,?)");
            foreach ($roles as $role) {
                $stmt->execute([$role, app_mb_substr($type, 0, 80), app_mb_substr($title, 0, 250), app_mb_substr($body, 0, 500), $link !== null ? app_mb_substr($link, 0, 500) : null, $now]);
            }
        } catch (Throwable $e) { app_log('admin_notify_roles_failed', ['error' => get_class($e)]); }
    }

    private static function optionalUrl($value, string $label): string {
        $url = trim((string)($value ?? ''));
        if (app_mb_strlen($url) > 500) json_response(['message' => $label . ' is too long (max 500 characters).'], 422);
        if ($url !== '' && !preg_match('#^(https?://|/)#i', $url)) json_response(['message' => $label . ' must start with http://, https:// or /.'], 422);
        return $url;
    }

    private static function boolValue($value): int {
        return filter_var($value, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
    }

    private static function text($value, int $max): string {
        $text = trim((string)($value ?? ''));
        if (app_mb_strlen($text) > $max) $text = app_mb_substr($text, 0, $max);
        return $text;
    }

    private static function jsonList($value): ?string {
        if ($value === null) return null;
        if (is_array($value)) {
            $items = array_values(array_filter(array_map(static function($item): string {
                return trim((string)$item);
            }, $value), static function(string $item): bool { return $item !== ''; }));
            return json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }
        $text = trim((string)$value);
        if ($text === '') return null;
        $decoded = json_decode($text, true);
        if (is_array($decoded)) return json_encode(array_values($decoded), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $lines = preg_split('/\r\n|\r|\n/', $text) ?: [];
        $items = array_values(array_filter(array_map('trim', $lines), static function(string $item): bool { return $item !== ''; }));
        return json_encode($items, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    private static function validDate(string $date): bool {
        if ($date === '') return true;
        $parsed = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
        return $parsed instanceof DateTimeImmutable && $parsed->format('Y-m-d') === $date;
    }

    private static function normalizeDateTime(string $value): ?string {
        $value = trim($value);
        if ($value === '') return null;
        $ts = strtotime($value);
        return $ts === false ? null : date('Y-m-d H:i:s', $ts);
    }

    private static function insertRow(PDO $pdo, string $table, array $data): int {
        $cols = array_keys($data);
        $sql = 'INSERT INTO `' . $table . '` (`' . implode('`,`', $cols) . '`) VALUES (' . implode(',', array_fill(0, count($cols), '?')) . ')';
        $pdo->prepare($sql)->execute(array_values($data));
        return (int)$pdo->lastInsertId();
    }

    private static function updateRow(PDO $pdo, string $table, int $id, array $data): void {
        $cols = array_keys($data);
        $set = implode(',', array_map(static function(string $c): string { return '`' . $c . '`=?'; }, $cols));
        $values = array_values($data);
        $values[] = $id;
        $pdo->prepare('UPDATE `' . $table . '` SET ' . $set . ' WHERE id=?')->execute($values);
    }

    private static function uniqueSlug(PDO $pdo, string $table, string $slug, int $ignoreId = 0): string {
        $base = $slug !== '' ? $slug : 'item';
        $candidate = $base;
        $i = 2;
        while (true) {
            $stmt = $pdo->prepare('SELECT id FROM `' . $table . '` WHERE slug=? AND id<>? LIMIT 1');
            $stmt->execute([$candidate, $ignoreId]);
            if (!$stmt->fetchColumn()) return $candidate;
            $candidate = $base . '-' . $i;
            $i++;
        }
    }

    // ------------------------------------------------------------------ Hero slides

    public static function listHeroSlides(?PDO $websitePdo, ?PDO $systemPdo): void {
        self::requireAdmin($systemPdo);
        if (!$websitePdo) { json_response(['message' => 'Website content storage is unavailable.'], 503); return; }
        try {
            json_response(['data' => $websitePdo->query('SELECT * FROM hero_slides ORDER BY sort_order ASC, id ASC LIMIT 200')->fetchAll()]);
        } catch (Throwable $e) {
            app_log('hero_slides_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load hero slides.'], 503);
        }
    }

    private static function heroSlideData(array $d): array {
        $title = self::text($d['title'] ?? '', 255);
        if ($title === '') json_response(['message' => 'Enter a slide title.'], 422);
        $mediaRaw = (string)($d['media_type'] ?? 'image');
        $mediaType = in_array($mediaRaw, ['image', 'video'], true) ? $mediaRaw : 'image';
        $mediaUrl = self::text($d['media_url'] ?? '', 500);
        if ($mediaUrl !== '' && !preg_match('#^(https?://|/)#i', $mediaUrl)) json_response(['message' => 'Media URL must start with http://, https:// or /.'], 422);
        $duration = isset($d['duration_ms']) && $d['duration_ms'] !== '' ? max(3000, min(120000, (int)$d['duration_ms'])) : 6500;
        $focalRaw = strtolower(trim((string)($d['focal_point'] ?? 'center')));
        $focal = in_array($focalRaw, ['center', 'top', 'bottom', 'left', 'right', 'top-left', 'top-right', 'bottom-left', 'bottom-right'], true) ? $focalRaw : 'center';
        $overlayRaw = strtolower(trim((string)($d['overlay_strength'] ?? 'balanced')));
        $overlay = in_array($overlayRaw, ['light', 'balanced', 'strong'], true) ? $overlayRaw : 'balanced';
        return [
            'title' => $title,
            'subtitle' => self::text($d['subtitle'] ?? '', 2000),
            'cta_primary_label' => self::text($d['cta_primary_label'] ?? '', 120),
            'cta_primary_link' => self::text($d['cta_primary_link'] ?? '', 255),
            'cta_secondary_label' => self::text($d['cta_secondary_label'] ?? '', 120),
            'cta_secondary_link' => self::text($d['cta_secondary_link'] ?? '', 255),
            'media_type' => $mediaType,
            'media_url' => $mediaUrl,
            'fallback_image_url' => self::text($d['fallback_image_url'] ?? '', 500),
            'focal_point' => $focal,
            'overlay_strength' => $overlay,
            'duration_ms' => $duration,
            'sort_order' => isset($d['sort_order']) && $d['sort_order'] !== '' ? (int)$d['sort_order'] : 0,
            'is_active' => array_key_exists('is_active', $d) ? self::boolValue($d['is_active']) : 1,
        ];
    }

    public static function reorderHeroSlides(?PDO $websitePdo, ?PDO $systemPdo): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        $d = get_json_body();
        $order = is_array($d['order'] ?? null) ? $d['order'] : [];
        $ids = [];
        foreach ($order as $id) {
            if (filter_var($id, FILTER_VALIDATE_INT) !== false && (int)$id > 0) $ids[] = (int)$id;
        }
        if (!$ids) json_response(['message' => 'Provide an ordered list of slide IDs.'], 422);
        try {
            $pdoOrder = has_col($websitePdo, 'hero_slides', 'focal_point');
            $now = now_sql();
            $pdo = $websitePdo;
            $pdo->beginTransaction();
            $stmt = $pdo->prepare('UPDATE hero_slides SET sort_order=?, updated_at=? WHERE id=?');
            foreach (array_values($ids) as $index => $id) $stmt->execute([$index + 1, $now, $id]);
            $pdo->commit();
            self::audit($systemPdo, $user, 'hero_slides_reordered', 'hero_slide', null, ['order' => $ids]);
            json_response(['ok' => true, 'message' => 'Hero slide order saved.', 'schema_ready' => $pdoOrder]);
        } catch (Throwable $e) {
            if ($websitePdo->inTransaction()) $websitePdo->rollBack();
            app_log('hero_slides_reorder_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to reorder hero slides.'], 503);
        }
    }

    public static function createHeroSlide(?PDO $websitePdo, ?PDO $systemPdo): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        $data = self::heroSlideData(get_json_body());
        $now = now_sql();
        if (!has_col($websitePdo, 'hero_slides', 'focal_point')) { unset($data['focal_point'], $data['overlay_strength']); }
        $data['created_at'] = $now;
        $data['updated_at'] = $now;
        try {
            $id = self::insertRow($websitePdo, 'hero_slides', $data);
            self::audit($systemPdo, $user, 'hero_slide_created', 'hero_slide', $id, ['title' => $data['title']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Hero slide created.'], 201);
        } catch (Throwable $e) {
            app_log('hero_slide_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to create the hero slide.'], 503);
        }
    }

    public static function updateHeroSlide(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid hero slide.'], 422);
        try {
            $exists = $websitePdo->prepare('SELECT id FROM hero_slides WHERE id=? LIMIT 1');
            $exists->execute([$id]);
            if (!$exists->fetchColumn()) json_response(['message' => 'Hero slide not found.'], 404);
        } catch (Throwable $e) { json_response(['message' => 'Unable to update the hero slide.'], 503); }
        $data = self::heroSlideData(get_json_body());
        if (!has_col($websitePdo, 'hero_slides', 'focal_point')) { unset($data['focal_point'], $data['overlay_strength']); }
        $data['updated_at'] = now_sql();
        try {
            self::updateRow($websitePdo, 'hero_slides', $id, $data);
            self::audit($systemPdo, $user, 'hero_slide_updated', 'hero_slide', $id, ['title' => $data['title']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Hero slide updated.']);
        } catch (Throwable $e) {
            app_log('hero_slide_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the hero slide.'], 503);
        }
    }

    public static function deactivateHeroSlide(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid hero slide.'], 422);
        $permanent = isset($_GET['hard']) && (string)$_GET['hard'] === '1';
        try {
            if ($permanent) {
                $exists = $websitePdo->prepare('SELECT id,title FROM hero_slides WHERE id=? LIMIT 1');
                $exists->execute([$id]);
                $row = $exists->fetch();
                if (!$row) { json_response(['message' => 'Hero slide not found.'], 404); return; }
                $websitePdo->prepare('DELETE FROM hero_slides WHERE id=?')->execute([$id]);
                self::audit($systemPdo, $user, 'hero_slide_deleted', 'hero_slide', $id, ['title' => $row['title']]);
                json_response(['ok' => true, 'message' => 'Hero slide deleted permanently.']);
                return;
            }
            $stmt = $websitePdo->prepare('UPDATE hero_slides SET is_active=0, updated_at=? WHERE id=?');
            $stmt->execute([now_sql(), $id]);
            if ($stmt->rowCount() === 0) {
                $exists = $websitePdo->prepare('SELECT id FROM hero_slides WHERE id=?');
                $exists->execute([$id]);
                if (!$exists->fetchColumn()) json_response(['message' => 'Hero slide not found.'], 404);
            }
            self::audit($systemPdo, $user, 'hero_slide_deactivated', 'hero_slide', $id);
            json_response(['ok' => true, 'message' => 'Hero slide deactivated. The record was preserved.']);
        } catch (Throwable $e) {
            app_log('hero_slide_deactivate_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to deactivate the hero slide.'], 503);
        }
    }

    // ------------------------------------------------------------------ Gates

    private static function gateTable(string $type): string {
        return $type === 'international' ? 'international_gates' : 'national_gates';
    }

    public static function listGates(?PDO $websitePdo, ?PDO $systemPdo, string $type): void {
        self::requireAdmin($systemPdo);
        if (!$websitePdo) { json_response(['message' => 'Website content storage is unavailable.'], 503); return; }
        $table = self::gateTable($type);
        try {
            json_response(['data' => $websitePdo->query('SELECT * FROM `' . $table . '` ORDER BY sort_order ASC, id ASC LIMIT 200')->fetchAll()]);
        } catch (Throwable $e) {
            app_log('admin_gates_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load gates.'], 503);
        }
    }

    private static function gateData(PDO $websitePdo, array $d, string $type, int $ignoreId): array {
        $table = self::gateTable($type);
        $name = self::text($d['name'] ?? '', 180);
        if ($name === '') json_response(['message' => 'Enter a gate name.'], 422);
        $slug = slugify((string)($d['slug'] ?? '')) ?: slugify($name);
        $slug = self::uniqueSlug($websitePdo, $table, $slug, $ignoreId);
        $data = [
            'name' => $name,
            'slug' => $slug,
            'location' => self::text($d['location'] ?? '', 255),
            'leader_name' => self::text($d['leader_name'] ?? '', 180),
            'spiritual_significance' => self::text($d['spiritual_significance'] ?? '', 5000),
            'scripture_ref' => self::text($d['scripture_ref'] ?? '', 180),
            'scripture_text' => self::text($d['scripture_text'] ?? '', 5000),
            'description' => self::text($d['description'] ?? '', 20000),
            'activities_json' => self::jsonList($d['activities'] ?? ($d['activities_json'] ?? null)),
            'image_url' => self::text($d['image_url'] ?? '', 500),
            'sort_order' => isset($d['sort_order']) && $d['sort_order'] !== '' ? (int)$d['sort_order'] : 0,
            'is_active' => array_key_exists('is_active', $d) ? self::boolValue($d['is_active']) : 1,
        ];
        if ($type === 'international') {
            $data['country'] = self::text($d['country'] ?? '', 120);
            $data['focus'] = self::text($d['focus'] ?? '', 255);
        }
        return $data;
    }

    public static function createGate(?PDO $websitePdo, ?PDO $systemPdo, string $type): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        $table = self::gateTable($type);
        $data = self::gateData($websitePdo, get_json_body(), $type, 0);
        $now = now_sql();
        $data['created_at'] = $now;
        $data['updated_at'] = $now;
        try {
            $id = self::insertRow($websitePdo, $table, $data);
            self::audit($systemPdo, $user, 'gate_created', $type . '_gate', $id, ['name' => $data['name']]);
            json_response(['ok' => true, 'id' => $id, 'slug' => $data['slug'], 'message' => 'Gate created.'], 201);
        } catch (Throwable $e) {
            app_log('gate_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to create the gate.'], 503);
        }
    }

    public static function updateGate(?PDO $websitePdo, ?PDO $systemPdo, string $type, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid gate.'], 422);
        $table = self::gateTable($type);
        try {
            $exists = $websitePdo->prepare('SELECT id FROM `' . $table . '` WHERE id=? LIMIT 1');
            $exists->execute([$id]);
            if (!$exists->fetchColumn()) json_response(['message' => 'Gate not found.'], 404);
        } catch (Throwable $e) { json_response(['message' => 'Unable to update the gate.'], 503); }
        $data = self::gateData($websitePdo, get_json_body(), $type, $id);
        $data['updated_at'] = now_sql();
        try {
            self::updateRow($websitePdo, $table, $id, $data);
            self::audit($systemPdo, $user, 'gate_updated', $type . '_gate', $id, ['name' => $data['name']]);
            json_response(['ok' => true, 'id' => $id, 'slug' => $data['slug'], 'message' => 'Gate updated.']);
        } catch (Throwable $e) {
            app_log('gate_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the gate.'], 503);
        }
    }

    public static function deactivateGate(?PDO $websitePdo, ?PDO $systemPdo, string $type, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid gate.'], 422);
        $table = self::gateTable($type);
        try {
            $stmt = $websitePdo->prepare('UPDATE `' . $table . '` SET is_active=0, updated_at=? WHERE id=?');
            $stmt->execute([now_sql(), $id]);
            if ($stmt->rowCount() === 0) {
                $exists = $websitePdo->prepare('SELECT id FROM `' . $table . '` WHERE id=?');
                $exists->execute([$id]);
                if (!$exists->fetchColumn()) json_response(['message' => 'Gate not found.'], 404);
            }
            self::audit($systemPdo, $user, 'gate_deactivated', $type . '_gate', $id);
            json_response(['ok' => true, 'message' => 'Gate deactivated. The record was preserved.']);
        } catch (Throwable $e) {
            app_log('gate_deactivate_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to deactivate the gate.'], 503);
        }
    }

    // ------------------------------------------------------------------ Missions

    public static function listMissions(?PDO $websitePdo, ?PDO $systemPdo): void {
        self::requireAdmin($systemPdo);
        if (!$websitePdo) { json_response(['message' => 'Website content storage is unavailable.'], 503); return; }
        try {
            json_response(['data' => $websitePdo->query('SELECT * FROM missions ORDER BY id DESC LIMIT 200')->fetchAll()]);
        } catch (Throwable $e) {
            app_log('admin_missions_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load missions.'], 503);
        }
    }

    private static function missionData(PDO $websitePdo, array $d, int $ignoreId): array {
        $title = self::text($d['title'] ?? '', 255);
        if ($title === '') json_response(['message' => 'Enter a mission title.'], 422);
        $slug = slugify((string)($d['slug'] ?? '')) ?: slugify($title);
        $slug = self::uniqueSlug($websitePdo, 'missions', $slug, $ignoreId);
        $startDate = trim((string)($d['start_date'] ?? ''));
        if (!self::validDate($startDate)) json_response(['message' => 'Enter a valid start date (YYYY-MM-DD).'], 422);
        return [
            'title' => $title,
            'slug' => $slug,
            'location' => self::text($d['location'] ?? '', 255),
            'gate' => self::text($d['gate'] ?? '', 255),
            'date_label' => self::text($d['date_label'] ?? '', 120),
            'start_date' => $startDate !== '' ? $startDate : null,
            'description' => self::text($d['description'] ?? '', 20000),
            'highlights_json' => self::jsonList($d['highlights'] ?? ($d['highlights_json'] ?? null)),
            'lead_minister' => self::text($d['lead_minister'] ?? '', 180),
            'cover_image_url' => self::text($d['cover_image_url'] ?? '', 500),
            'gallery_json' => self::jsonList($d['gallery'] ?? ($d['gallery_json'] ?? null)),
            'is_published' => array_key_exists('is_published', $d) ? self::boolValue($d['is_published']) : 1,
        ];
    }

    public static function createMission(?PDO $websitePdo, ?PDO $systemPdo): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        $data = self::missionData($websitePdo, get_json_body(), 0);
        $now = now_sql();
        $data['created_at'] = $now;
        $data['updated_at'] = $now;
        try {
            $id = self::insertRow($websitePdo, 'missions', $data);
            self::audit($systemPdo, $user, 'mission_created', 'mission', $id, ['title' => $data['title']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Mission created.'], 201);
        } catch (Throwable $e) {
            app_log('mission_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to create the mission.'], 503);
        }
    }

    public static function updateMission(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid mission.'], 422);
        try {
            $exists = $websitePdo->prepare('SELECT id FROM missions WHERE id=? LIMIT 1');
            $exists->execute([$id]);
            if (!$exists->fetchColumn()) json_response(['message' => 'Mission not found.'], 404);
        } catch (Throwable $e) { json_response(['message' => 'Unable to update the mission.'], 503); }
        $data = self::missionData($websitePdo, get_json_body(), $id);
        $data['updated_at'] = now_sql();
        try {
            self::updateRow($websitePdo, 'missions', $id, $data);
            self::audit($systemPdo, $user, 'mission_updated', 'mission', $id, ['title' => $data['title']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Mission updated.']);
        } catch (Throwable $e) {
            app_log('mission_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the mission.'], 503);
        }
    }

    public static function deactivateMission(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid mission.'], 422);
        try {
            $stmt = $websitePdo->prepare('UPDATE missions SET is_published=0, updated_at=? WHERE id=?');
            $stmt->execute([now_sql(), $id]);
            if ($stmt->rowCount() === 0) {
                $exists = $websitePdo->prepare('SELECT id FROM missions WHERE id=?');
                $exists->execute([$id]);
                if (!$exists->fetchColumn()) json_response(['message' => 'Mission not found.'], 404);
            }
            self::audit($systemPdo, $user, 'mission_unpublished', 'mission', $id);
            json_response(['ok' => true, 'message' => 'Mission unpublished. The record was preserved.']);
        } catch (Throwable $e) {
            app_log('mission_deactivate_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to unpublish the mission.'], 503);
        }
    }

    // ------------------------------------------------------------------ Leadership

    public static function listLeadership(?PDO $websitePdo, ?PDO $systemPdo): void {
        self::requireAdmin($systemPdo);
        if (!$websitePdo) { json_response(['message' => 'Website content storage is unavailable.'], 503); return; }
        try {
            json_response(['data' => $websitePdo->query('SELECT * FROM leadership_members ORDER BY sort_order ASC, id ASC LIMIT 300')->fetchAll()]);
        } catch (Throwable $e) {
            app_log('admin_leadership_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load leadership profiles.'], 503);
        }
    }

    private static function leaderData(array $d): array {
        $name = self::text($d['name'] ?? '', 180);
        if ($name === '') json_response(['message' => 'Enter the leader name.'], 422);
        $category = (string)($d['role_category'] ?? 'other');
        if (!in_array($category, ['executive', 'board', 'national_gate', 'international_gate', 'staff', 'other'], true)) $category = 'other';
        return [
            'name' => $name,
            'title' => self::text($d['title'] ?? '', 255),
            'role_category' => $category,
            'bio' => self::text($d['bio'] ?? '', 20000),
            'photo_url' => self::text($d['photo_url'] ?? '', 500),
            'sort_order' => isset($d['sort_order']) && $d['sort_order'] !== '' ? (int)$d['sort_order'] : 0,
            'is_published' => array_key_exists('is_published', $d) ? self::boolValue($d['is_published']) : 1,
        ];
    }

    public static function createLeader(?PDO $websitePdo, ?PDO $systemPdo): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        $data = self::leaderData(get_json_body());
        $now = now_sql();
        $data['created_at'] = $now;
        $data['updated_at'] = $now;
        try {
            $id = self::insertRow($websitePdo, 'leadership_members', $data);
            self::audit($systemPdo, $user, 'leader_created', 'leadership_member', $id, ['name' => $data['name']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Leadership profile created.'], 201);
        } catch (Throwable $e) {
            app_log('leader_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to create the leadership profile.'], 503);
        }
    }

    public static function updateLeader(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid leadership profile.'], 422);
        try {
            $exists = $websitePdo->prepare('SELECT id FROM leadership_members WHERE id=? LIMIT 1');
            $exists->execute([$id]);
            if (!$exists->fetchColumn()) json_response(['message' => 'Leadership profile not found.'], 404);
        } catch (Throwable $e) { json_response(['message' => 'Unable to update the leadership profile.'], 503); }
        $data = self::leaderData(get_json_body());
        $data['updated_at'] = now_sql();
        try {
            self::updateRow($websitePdo, 'leadership_members', $id, $data);
            self::audit($systemPdo, $user, 'leader_updated', 'leadership_member', $id, ['name' => $data['name']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Leadership profile updated.']);
        } catch (Throwable $e) {
            app_log('leader_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the leadership profile.'], 503);
        }
    }

    public static function deactivateLeader(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid leadership profile.'], 422);
        try {
            $stmt = $websitePdo->prepare('UPDATE leadership_members SET is_published=0, updated_at=? WHERE id=?');
            $stmt->execute([now_sql(), $id]);
            if ($stmt->rowCount() === 0) {
                $exists = $websitePdo->prepare('SELECT id FROM leadership_members WHERE id=?');
                $exists->execute([$id]);
                if (!$exists->fetchColumn()) json_response(['message' => 'Leadership profile not found.'], 404);
            }
            self::audit($systemPdo, $user, 'leader_unpublished', 'leadership_member', $id);
            json_response(['ok' => true, 'message' => 'Leadership profile unpublished. The record was preserved.']);
        } catch (Throwable $e) {
            app_log('leader_deactivate_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to unpublish the leadership profile.'], 503);
        }
    }

    // ------------------------------------------------------------------ Testimonies

    public static function listTestimonies(?PDO $websitePdo, ?PDO $systemPdo): void {
        self::requireAdmin($systemPdo);
        if (!$websitePdo) { json_response(['message' => 'Website content storage is unavailable.'], 503); return; }
        try {
            json_response(['data' => $websitePdo->query('SELECT * FROM testimonies ORDER BY id DESC LIMIT 200')->fetchAll()]);
        } catch (Throwable $e) {
            app_log('admin_testimonies_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load testimonies.'], 503);
        }
    }

    private static function testimonyData(array $d): array {
        $name = self::text($d['name'] ?? '', 180);
        $content = self::text($d['content'] ?? '', 10000);
        $status = (string)($d['status'] ?? 'approved');
        if (!in_array($status, ['pending', 'approved', 'rejected'], true)) $status = 'approved';
        if ($name === '' || $content === '') json_response(['message' => 'Enter the testimony name and content.'], 422);
        return [
            'name' => $name,
            'location' => self::text($d['location'] ?? '', 180),
            'content' => $content,
            'is_featured' => array_key_exists('is_featured', $d) ? self::boolValue($d['is_featured']) : 0,
            'status' => $status,
        ];
    }

    public static function createTestimony(?PDO $websitePdo, ?PDO $systemPdo): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        $data = self::testimonyData(get_json_body());
        $now = now_sql();
        $data['created_at'] = $now;
        $data['updated_at'] = $now;
        try {
            $id = self::insertRow($websitePdo, 'testimonies', $data);
            self::audit($systemPdo, $user, 'testimony_created', 'testimony', $id, ['name' => $data['name']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Testimony saved.'], 201);
        } catch (Throwable $e) {
            app_log('testimony_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to save the testimony.'], 503);
        }
    }

    public static function updateTestimony(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid testimony.'], 422);
        try {
            $exists = $websitePdo->prepare('SELECT id FROM testimonies WHERE id=? LIMIT 1');
            $exists->execute([$id]);
            if (!$exists->fetchColumn()) json_response(['message' => 'Testimony not found.'], 404);
        } catch (Throwable $e) { json_response(['message' => 'Unable to update the testimony.'], 503); }
        $data = self::testimonyData(get_json_body());
        $data['updated_at'] = now_sql();
        try {
            self::updateRow($websitePdo, 'testimonies', $id, $data);
            self::audit($systemPdo, $user, 'testimony_updated', 'testimony', $id, ['status' => $data['status']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Testimony updated.']);
        } catch (Throwable $e) {
            app_log('testimony_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the testimony.'], 503);
        }
    }

    public static function rejectTestimony(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid testimony.'], 422);
        try {
            $stmt = $websitePdo->prepare("UPDATE testimonies SET status='rejected', updated_at=? WHERE id=?");
            $stmt->execute([now_sql(), $id]);
            if ($stmt->rowCount() === 0) {
                $exists = $websitePdo->prepare('SELECT id FROM testimonies WHERE id=?');
                $exists->execute([$id]);
                if (!$exists->fetchColumn()) json_response(['message' => 'Testimony not found.'], 404);
            }
            self::audit($systemPdo, $user, 'testimony_rejected', 'testimony', $id);
            json_response(['ok' => true, 'message' => 'Testimony rejected. The record was preserved.']);
        } catch (Throwable $e) {
            app_log('testimony_reject_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to reject the testimony.'], 503);
        }
    }

    // ------------------------------------------------------------------ Announcements

    public static function listAnnouncements(?PDO $websitePdo, ?PDO $systemPdo): void {
        self::requireAdmin($systemPdo);
        if (!$websitePdo) { json_response(['message' => 'Website content storage is unavailable.'], 503); return; }
        try {
            json_response(['data' => $websitePdo->query('SELECT * FROM announcements ORDER BY id DESC LIMIT 200')->fetchAll()]);
        } catch (Throwable $e) {
            app_log('admin_announcements_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load announcements.'], 503);
        }
    }

    private static function announcementData(array $d, string $fallbackPublishedAt = ''): array {
        $title = self::text($d['title'] ?? '', 255);
        if ($title === '') json_response(['message' => 'Enter an announcement title.'], 422);
        $published = self::normalizeDateTime((string)($d['published_at'] ?? ''));
        if ($published === null) $published = $fallbackPublishedAt !== '' ? $fallbackPublishedAt : now_sql();
        return [
            'title' => $title,
            'body' => self::text($d['body'] ?? '', 20000),
            'category' => self::text($d['category'] ?? '', 80),
            'link' => self::text($d['link'] ?? '', 500),
            'is_published' => array_key_exists('is_published', $d) ? self::boolValue($d['is_published']) : 1,
            'is_important' => array_key_exists('is_important', $d) ? self::boolValue($d['is_important']) : 0,
            'published_at' => $published,
        ];
    }

    public static function createAnnouncement(?PDO $websitePdo, ?PDO $systemPdo): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        $data = self::announcementData(get_json_body());
        $now = now_sql();
        $data['created_by'] = (int)$user['id'];
        $data['created_at'] = $now;
        $data['updated_at'] = $now;
        try {
            $id = self::insertRow($websitePdo, 'announcements', $data);
            self::audit($systemPdo, $user, 'announcement_created', 'announcement', $id, ['title' => $data['title']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Announcement published.'], 201);
        } catch (Throwable $e) {
            app_log('announcement_create_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to create the announcement.'], 503);
        }
    }

    public static function updateAnnouncement(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid announcement.'], 422);
        $existing = null;
        try {
            $stmt = $websitePdo->prepare('SELECT id,published_at FROM announcements WHERE id=? LIMIT 1');
            $stmt->execute([$id]);
            $existing = $stmt->fetch();
            if (!$existing) json_response(['message' => 'Announcement not found.'], 404);
        } catch (Throwable $e) { json_response(['message' => 'Unable to update the announcement.'], 503); }
        $data = self::announcementData(get_json_body(), (string)($existing['published_at'] ?? ''));
        $data['updated_at'] = now_sql();
        try {
            self::updateRow($websitePdo, 'announcements', $id, $data);
            self::audit($systemPdo, $user, 'announcement_updated', 'announcement', $id, ['title' => $data['title']]);
            json_response(['ok' => true, 'id' => $id, 'message' => 'Announcement updated.']);
        } catch (Throwable $e) {
            app_log('announcement_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the announcement.'], 503);
        }
    }

    public static function deactivateAnnouncement(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid announcement.'], 422);
        try {
            $stmt = $websitePdo->prepare('UPDATE announcements SET is_published=0, updated_at=? WHERE id=?');
            $stmt->execute([now_sql(), $id]);
            if ($stmt->rowCount() === 0) {
                $exists = $websitePdo->prepare('SELECT id FROM announcements WHERE id=?');
                $exists->execute([$id]);
                if (!$exists->fetchColumn()) json_response(['message' => 'Announcement not found.'], 404);
            }
            self::audit($systemPdo, $user, 'announcement_unpublished', 'announcement', $id);
            json_response(['ok' => true, 'message' => 'Announcement unpublished. The record was preserved.']);
        } catch (Throwable $e) {
            app_log('announcement_deactivate_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to unpublish the announcement.'], 503);
        }
    }

    public static function publicAnnouncements(?PDO $websitePdo): void {
        if (!$websitePdo) { json_response(['message' => 'Website content storage is unavailable.'], 503); return; }
        try {
            json_response(['data' => $websitePdo->query('SELECT id,title,body,category,link,is_important,published_at FROM announcements WHERE is_published=1 ORDER BY is_important DESC, published_at DESC, id DESC LIMIT 20')->fetchAll()]);
        } catch (Throwable $e) { app_log('public_announcements_read_failed', ['error' => get_class($e)]); json_response(['message' => 'Unable to load announcements.'], 503); }
    }

    // ------------------------------------------------------------------ Daily words

    public static function listDailyWords(?PDO $websitePdo, ?PDO $systemPdo): void {
        self::requireAdmin($systemPdo);
        if (!$websitePdo) { json_response(['message' => 'Website content storage is unavailable.'], 503); return; }
        try {
            json_response(['data' => $websitePdo->query('SELECT * FROM daily_words ORDER BY id DESC LIMIT 300')->fetchAll()]);
        } catch (Throwable $e) {
            app_log('admin_daily_words_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load daily words.'], 503);
        }
    }

    public static function updateDailyWord(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid daily word.'], 422);
        try {
            $stmt = $websitePdo->prepare('SELECT * FROM daily_words WHERE id=? LIMIT 1');
            $stmt->execute([$id]);
            $current = $stmt->fetch();
            if (!$current) json_response(['message' => 'Daily word not found.'], 404);
        } catch (Throwable $e) { json_response(['message' => 'Unable to update the daily word.'], 503); }
        $d = get_json_body();
        $pick = static function(string $key, string $fallback) use ($d): string {
            return array_key_exists($key, $d) ? trim((string)$d[$key]) : (string)$fallback;
        };
        $title = $pick('title', $current['title']);
        $reference = $pick('scripture_reference', $current['scripture_reference']);
        $content = $pick('content', $current['content']);
        $scriptureText = $pick('scripture_text', $current['scripture_text'] ?? '');
        $author = $pick('author', $current['author'] ?? '');
        $prayerPoints = $pick('prayer_points', $current['prayer_points'] ?? '');
        if ($title === '' || app_mb_strlen($title) > 255) json_response(['message' => 'Enter a daily word title (max 255 characters).'], 422);
        if ($reference === '' || app_mb_strlen($reference) > 255) json_response(['message' => 'Enter the scripture reference (max 255 characters).'], 422);
        if ($content === '' || app_mb_strlen($content) > 100000) json_response(['message' => 'Enter the devotional content (max 100000 characters).'], 422);
        if (app_mb_strlen($scriptureText) > 20000) json_response(['message' => 'Scripture text is too long (max 20000 characters).'], 422);
        if (app_mb_strlen($prayerPoints) > 20000) json_response(['message' => 'Prayer points are too long (max 20000 characters).'], 422);
        if (app_mb_strlen($author) > 180) json_response(['message' => 'Author name is too long (max 180 characters).'], 422);
        $status = $pick('status', $current['status']);
        if (!in_array($status, ['draft', 'review', 'published', 'archived'], true)) json_response(['message' => 'Invalid daily word status.'], 422);
        $publishedAt = (string)($current['published_at'] ?: now_sql());
        if (array_key_exists('published_at', $d)) {
            $rawPublished = trim((string)$d['published_at']);
            if ($rawPublished !== '') {
                $ts = strtotime($rawPublished);
                if ($ts === false) json_response(['message' => 'Enter a valid publish date and time.'], 422);
                $publishedAt = date('Y-m-d H:i:s', $ts);
            }
        }
        $imageUrl = self::optionalUrl(array_key_exists('featured_image_url', $d) ? $d['featured_image_url'] : ($current['featured_image_url'] ?? ''), 'Featured image URL');
        $audioUrl = self::optionalUrl(array_key_exists('audio_url', $d) ? $d['audio_url'] : ($current['audio_url'] ?? ''), 'Audio URL');
        $videoUrl = self::optionalUrl(array_key_exists('video_url', $d) ? $d['video_url'] : ($current['video_url'] ?? ''), 'Video URL');
        $data = [
            'title' => $title,
            'scripture_reference' => $reference,
            'scripture_text' => $scriptureText,
            'content' => $content,
            'author' => $author,
            'featured_image_url' => $imageUrl !== '' ? $imageUrl : null,
            'audio_url' => $audioUrl !== '' ? $audioUrl : null,
            'video_url' => $videoUrl !== '' ? $videoUrl : null,
            'prayer_points' => $prayerPoints,
            'status' => $status,
            'is_featured' => array_key_exists('is_featured', $d) ? self::boolValue($d['is_featured']) : (int)$current['is_featured'],
            'published_at' => $publishedAt,
            'updated_at' => now_sql(),
        ];
        try {
            self::updateRow($websitePdo, 'daily_words', $id, $data);
            self::audit($systemPdo, $user, 'daily_word_updated', 'daily_word', $id, ['status' => $status]);
            if ($status === 'published' && (string)$current['status'] !== 'published' && strtotime($publishedAt) <= time()) {
                self::notifyRoles($systemPdo, ['member','super_admin','ministry_admin','communications_officer','daily_word_editor','content_editor'], 'daily_word', 'Daily Word published', $title . ' (' . $reference . ')', '/daily-word/' . $id);
            }
            json_response(['ok' => true, 'id' => $id, 'message' => 'Daily word updated.']);
        } catch (Throwable $e) {
            app_log('daily_word_update_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to update the daily word.'], 503);
        }
    }

    public static function archiveDailyWord(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) json_response(['message' => 'Invalid daily word.'], 422);
        try {
            $stmt = $websitePdo->prepare("UPDATE daily_words SET status='archived', updated_at=? WHERE id=?");
            $stmt->execute([now_sql(), $id]);
            if ($stmt->rowCount() === 0) {
                $exists = $websitePdo->prepare('SELECT id FROM daily_words WHERE id=?');
                $exists->execute([$id]);
                if (!$exists->fetchColumn()) json_response(['message' => 'Daily word not found.'], 404);
            }
            self::audit($systemPdo, $user, 'daily_word_archived', 'daily_word', $id);
            json_response(['ok' => true, 'message' => 'Daily word archived. The record was preserved.']);
        } catch (Throwable $e) {
            app_log('daily_word_archive_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to archive the daily word.'], 503);
        }
    }

    // ------------------------------------------------------------------ Settings + media

    public static function getSettings(?PDO $websitePdo, ?PDO $systemPdo): void {
        self::requireAdmin($systemPdo);
        json_response(['settings' => public_settings($websitePdo)]);
    }

    public static function listMedia(?PDO $websitePdo, ?PDO $systemPdo): void {
        self::requireAdmin($systemPdo);
        if (!$websitePdo) { json_response(['message' => 'Website content storage is unavailable.'], 503); return; }
        try {
            json_response(['data' => $websitePdo->query('SELECT * FROM media_library ORDER BY id DESC LIMIT 300')->fetchAll()]);
        } catch (Throwable $e) {
            app_log('admin_media_read_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to load the media library.'], 503);
        }
    }

    public static function deleteMedia(?PDO $websitePdo, ?PDO $systemPdo, int $id): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        if ($id < 1) { json_response(['message' => 'Invalid media item.'], 422); return; }
        try {
            $stmt = $websitePdo->prepare('SELECT id,title,file_path,file_url FROM media_library WHERE id=? LIMIT 1');
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            if (!$row) { json_response(['message' => 'Media item not found.'], 404); return; }
            $websitePdo->prepare('DELETE FROM media_library WHERE id=?')->execute([$id]);
            $filePath = str_replace('\\', '/', (string)($row['file_path'] ?? ''));
            $prefix = 'backend/storage/uploads/';
            if ($filePath !== '' && strpos($filePath, $prefix) === 0 && strpos($filePath, '..') === false) {
                $uploadsRoot = realpath(__DIR__ . '/../storage/uploads');
                $absolute = realpath(__DIR__ . '/../../' . $filePath);
                if ($uploadsRoot && $absolute) {
                    $rootNormalized = rtrim(str_replace('\\', '/', $uploadsRoot), '/') . '/';
                    $absNormalized = str_replace('\\', '/', $absolute);
                    if (strpos($absNormalized, $rootNormalized) === 0 && is_file($absolute)) @unlink($absolute);
                }
            }
            self::audit($systemPdo, $user, 'media_deleted', 'media_library', $id, ['title' => $row['title']]);
            json_response(['ok' => true, 'message' => 'Media item deleted from the library.']);
        } catch (Throwable $e) {
            app_log('media_delete_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to delete this media item.'], 503);
        }
    }

    public static function saveMedia(?PDO $websitePdo, ?PDO $systemPdo): void {
        $user = self::requireAdmin($systemPdo);
        self::requireWebsite($websitePdo);
        $d = get_json_body();
        $uploadConfig = app_config()['uploads'] ?? [];
        $maxBytes = (int)($uploadConfig['max_bytes'] ?? (10 * 1024 * 1024));
        $baseDir = rtrim((string)($uploadConfig['path'] ?? (__DIR__ . '/../storage/uploads')), '/\\');
        $baseUrl = rtrim((string)($uploadConfig['url'] ?? ''), '/');

        $fileUrl = '';
        $fileName = '';
        $filePath = '';
        $mimeType = '';
        $fileSize = 0;
        $mediaType = 'image';

        if (!empty($_FILES['file']) && is_array($_FILES['file'])) {
            $file = $_FILES['file'];
            if ((int)($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) json_response(['message' => 'The upload did not complete. Please try again.'], 422);
            $size = (int)($file['size'] ?? 0);
            if ($size <= 0 || $size > $maxBytes) json_response(['message' => 'File is too large. Maximum size is 10MB.'], 422);
            if (!is_uploaded_file($file['tmp_name'])) json_response(['message' => 'No file was received.'], 422);
            $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif', 'application/pdf' => 'pdf'];
            $mime = '';
            if (class_exists('finfo')) {
                $finfo = new finfo(FILEINFO_MIME_TYPE);
                $mime = (string)$finfo->file($file['tmp_name']);
            }
            if (!isset($allowed[$mime])) json_response(['message' => 'Unsupported file type. Upload JPG, PNG, WebP, GIF or PDF.'], 422);
            $ext = $allowed[$mime];
            $dir = $baseDir . '/media';
            ensure_upload_dir($dir);
            $storedName = 'media_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
            $dest = $dir . '/' . $storedName;
            if (!move_uploaded_file($file['tmp_name'], $dest)) json_response(['message' => 'Unable to store the uploaded file.'], 500);
            $fileUrl = $baseUrl !== '' ? $baseUrl . '/media/' . rawurlencode($storedName) : '/backend/storage/uploads/media/' . rawurlencode($storedName);
            $fileName = $storedName;
            $filePath = 'backend/storage/uploads/media/' . $storedName;
            $mimeType = $mime;
            $fileSize = $size;
            $mediaType = $ext === 'pdf' ? 'document' : 'image';
        } else {
            $fileUrl = self::text($d['file_url'] ?? '', 500);
            if ($fileUrl === '' || !preg_match('#^(https?://|/)#i', $fileUrl)) json_response(['message' => 'Upload a file or enter a valid media URL.'], 422);
            $fileName = basename((string)parse_url($fileUrl, PHP_URL_PATH)) ?: 'media';
            $filePath = $fileUrl;
            $ext = strtolower((string)pathinfo($fileName, PATHINFO_EXTENSION));
            $mimeMap = ['jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'gif' => 'image/gif', 'pdf' => 'application/pdf', 'mp4' => 'video/mp4', 'mp3' => 'audio/mpeg'];
            $mimeType = $mimeMap[$ext] ?? 'application/octet-stream';
            $fileSize = 0;
            if ($ext === 'pdf') $mediaType = 'document';
            elseif (in_array($ext, ['mp4', 'webm', 'mov'], true)) $mediaType = 'video';
            elseif ($ext === 'mp3') $mediaType = 'audio';
        }

        $allowedTypes = ['image', 'video', 'document', 'audio', 'other'];
        $requestedType = (string)($d['media_type'] ?? '');
        if ($requestedType !== '' && in_array($requestedType, $allowedTypes, true)) $mediaType = $requestedType;
        $title = self::text($d['title'] ?? '', 255);
        if ($title === '') $title = $fileName;
        $now = now_sql();
        $row = [
            'title' => $title,
            'file_name' => $fileName,
            'file_path' => $filePath,
            'file_url' => $fileUrl,
            'mime_type' => $mimeType,
            'file_size' => $fileSize,
            'media_type' => $mediaType,
            'alt_text' => self::text($d['alt_text'] ?? '', 255),
            'category' => self::text($d['category'] ?? '', 120),
            'uploaded_by' => (int)$user['id'],
            'created_at' => $now,
            'updated_at' => $now,
        ];
        try {
            $id = self::insertRow($websitePdo, 'media_library', $row);
            self::audit($systemPdo, $user, 'media_added', 'media_library', $id, ['title' => $title]);
            json_response(['ok' => true, 'id' => $id, 'file_url' => $fileUrl, 'message' => 'Media added to the library.'], 201);
        } catch (Throwable $e) {
            app_log('media_save_failed', ['error' => get_class($e)]);
            json_response(['message' => 'Unable to save the media record.'], 503);
        }
    }
}
