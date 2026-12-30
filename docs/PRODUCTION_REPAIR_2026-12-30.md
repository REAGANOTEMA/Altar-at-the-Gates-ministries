# Production repair runbook — 2026-12-30

## 1. Root causes confirmed on live (evidence)

All checks below were run against `https://altaratthegatesministries.org` from a development machine; no credentials are reproduced here.

| # | Symptom on live | Evidence | Root cause |
|---|---|---|---|
| 1 | Sign-in fails with HTTP 503 `Sign-in is not configured yet` | `POST /api.php?__api_route=/auth/login` → 503 | `APP_KEY` is empty at runtime. `/api.php?__api_route=/diagnostics` with the project `DIAG_TOKEN` returns 403, so the environment file is not on the server / not loaded. |
| 2 | DB health passes even though no env file is loaded | `GET /api.php/health` → `{"db":{"website":{"ok":true},"system":{"ok":true}}}` | `backend/config/config.php` contained hardcoded production database passwords as fallbacks. This masked the missing `.env.production` and left live credentials in source. Removed. |
| 3 | `/api/health` → 404, `/daily-word/30` → 404, `/events/<slug>` → 404, `/gates/national/<slug>` → 404 | HTTP 404 LiteSpeed page | Root `.htaccess` rewrite rules are not being applied (most likely the dotfile was never uploaded, or `AllowOverride`/mod_rewrite is off). `/api.php?__api_route=...` and static route shells work. |
| 4 | Production SQL dumps downloadable | `/database/website/altaratthegate_websites.sql` → 200 (84 KB), `/database/system/altaratthegate_systems.sql` → 200 (45 KB), `/website/installation.sql` → 200 | `Options -Indexes`/deny rules in `.htaccess` are not in effect; `database/`, `docs/`, `tests/`, `website/`, `frontend/` were uploaded to the web root. |
| 5 | Directory listings public | `/backend/`, `/docs/`, `/database/`, `/imgs/`, `/assets/` return autoindex HTML | Server autoindex enabled and `.htaccess` not in effect. |
| 6 | `/gates/` and `/ministry/` show `Index of /` | 200 autoindex HTML (1820 / 2068 bytes) | Those intermediate directories had no `index.html` shell. |
| 7 | Public GitHub repository contains live secrets | GitHub API: `"private": false`, `"visibility": "public"`; `.env.production`, `.env.deploy-ready` and hardcoded passwords in `config.php` are pushed to `main` | Secrets were committed. **Rotate everything listed in section 2.** |

Working on live already: homepage, `/about/`, `/login/`, `/admin/`, `/portal/`, `/api.php?__api_route=/hero-slides`, `/events`, `/daily-words`, `/chatbot/config`, `/settings/public` all return real DB content.

## 2. CRITICAL — rotate exposed credentials now

Because the GitHub repo is public and the live SQL dumps are downloadable, treat the following as compromised:

1. Both database passwords (`altaratthegate_websites`, `altaratthegate_systems`) — change them in the hosting panel, then update `DB_WEBSITE_PASS` / `DB_SYSTEM_PASS` (and the legacy `DB_PASS`) in the server `.env.production` and in your local `.env.production`. Also rotate any Pesapal/SMTP/OpenAI keys if they were ever placed in those files.
2. `APP_KEY` — generate a new 64-char random value; all existing login tokens become invalid (users sign in again).
3. `DIAG_TOKEN` — generate a new random value.
4. Make the GitHub repository private. Removing the files from the latest commit is not enough: history still contains them. Rewrite history/purge with `git filter-repo` (or delete and re-create the repo) **after** rotating.
5. Review the production database for unexpected activity (new admin users, changed settings, donations/contact data access). The dumps contain user password hashes, prayer requests, contact enquiries and donations.
6. The seeded admin account documented in the SQL has the initial password `ChangeMeNow!123`. If it was never changed, change it immediately after sign-in is restored.

Never paste new credentials into tracked files again; `.env.production` is now untracked in git.

## 3. Code changes made in this pass

- `backend/config/config.php`
  - Removed hardcoded production DB passwords and production DB name/user defaults; production values now come only from the environment file. Dev defaults remain for localhost.
  - Removed hardcoded production domain fallback for `HTTP_HOST`.
  - Default `API_BASE_URL` is now `{APP_URL}/api.php?__api_route=` so callbacks work even without rewrites; `API_BASE_URL` in `.env.production` matches.
- `backend/config/bootstrap.php`
  - `load_env()` strips a UTF-8 BOM and handles CRLF; records which env file was loaded (`env_file_loaded()`).
- `backend/api/index.php`
  - Removed hardcoded production/www domains from the CORS allow list (uses `APP_URL`/`FRONTEND_URL` plus same-host check).
  - `/diagnostics` (token-protected) now reports `env_file`, `app_debug`, `api_base_url`.
- `backend/bin/diagnose.php`
  - Supports `--url=VALUE` and `--env=VALUE` (as documented) as well as space-separated form.
  - Adds `config:env_file`, required-column checks, and remote probes for: functional routes, rewrite status, disabled scripts, sensitive-file exposure (`.env`, SQL dumps, docs, logs), PHP source exposure, and directory autoindex.
- `backend/bin/build_route_shells.php` (new, CLI only)
  - Generates static SPA route shells from the website DB so detail URLs work when `.htaccess` rewrites are unavailable.
- Generated static shells (52): `gates/index.html`, `ministry/index.html`, `daily-word/1..30/index.html`, `events/{prophetic-prayer-conference,may-2027-prayer-conference}/index.html`, `gates/national/<4 slugs>/index.html`, `gates/international/<5 slugs>/index.html`, `ministry/missions/<9 slugs>/index.html`.
- `assets/index.html`, `imgs/index.html`: minimal `noindex` pages to stop directory autoindex of static folders.
- `.htaccess`: added `Options -Indexes`; blocks `tests`, `scripts`, and everything under `backend/` except `backend/api/index.php` and `backend/storage/uploads/`.
- `frontend/public/.htaccess`, `frontend/dist/.htaccess`: same block-list hardening (dist layout still allows the `api/` rewrite to `backend/api/index.php`).
- `router.php` (local dev server only): blocks dotfiles (`/.env*`, `/.git*`), `scripts/`, and SQL/docs.
- `.env.production`: BOM removed, CRLF normalised, added `API_BASE_URL` and `DB_CHARSET=utf8mb4`. Untracked from git (`git rm --cached`), file kept locally.
- `.env`, `.env.example`, `.env.production.example`: BOM removed; templates updated (placeholders only).
- `.env.deploy-ready`: deleted (duplicate of `.env.production` with real secrets).
- `scripts/build-deploy-package.ps1` (new): builds `deploy-output/altar-at-the-gates-upload.zip` containing only public runtime files + `.htaccess`; excludes SQL dumps, docs, tests, source, dev scripts and all env files.
- `docs/PRODUCTION_REPAIR_2026-12-30.md`: this runbook.

No database schema changes, no SQL migrations, no data changes, no frontend source or design changes.

## 4. Deployment package

- Package: `deploy-output/altar-at-the-gates-upload.zip` (164 files, ~13.9 MB, no secrets).
- Includes: `index.html`, `api.php`, `.htaccess`, `manifest.webmanifest`, `service-worker.js`, `offline.html`, `assets/`, `imgs/`, `backend/`, all static route shell folders, `DEPLOY-README.txt`.
- Excludes: `database/`, `docs/`, `tests/`, `website/`, `frontend/`, `router.php`, `_t.php`, `php_probe.php`, `api_diagnose.php`, `*.md`, `*.sql`, all `.env*`.
- Rebuild any time with: `powershell -ExecutionPolicy Bypass -File scripts/build-deploy-package.ps1` (add `-IncludeEnv` only if you explicitly want `.env.production` inside the zip).

## 5. Exact deployment steps

1. **Back up** both databases (export SQL) and download/zip the current `public_html`.
2. Confirm the live document root. Upload the **contents** of `altar-at-the-gates-upload` into it (overwriting).
3. **Upload dotfiles** — this is the key step that was missed:
   - `.htaccess` (already inside the zip; ensure your upload tool keeps hidden files).
   - `.env.production` from the local project root into the same document root. It is intentionally not in the zip.
   - If you rotate secrets first (recommended), update `.env.production` with the new DB passwords, `APP_KEY`, `DIAG_TOKEN` before uploading.
4. **Remove from the web root on live** (move outside `public_html` or delete): `database/`, `docs/`, `tests/`, `website/`, `frontend/`, `router.php`, the `_t.php` / `php_probe.php` / `api_diagnose.php` stubs, and root `*.md` / `*.sql` files. They are not needed at runtime and were publicly downloadable.
5. In the hosting panel, enable Apache/LiteSpeed `.htaccess` processing and rewrite (`AllowOverride All`, `mod_rewrite`) for the domain, and turn directory listing off. If the panel cannot enable rewrites, the site still works through `api.php?__api_route=` and the static shells, but future dynamic slugs would need new shells (run `php backend/bin/build_route_shells.php` from the server CLI after adding content, or regenerate locally and upload).
6. PHP 8.2+ with `pdo_mysql`, `mbstring`, `curl`, `openssl`, `json`, `fileinfo`; MySQL/MariaDB user grants for both databases unchanged.
7. Server CLI verification:
   `php backend/bin/diagnose.php --env=production --url=https://altaratthegatesministries.org`
   Expect 0 FAIL / 0 ACTION REQUIRED.

## 6. Post-deploy verification checklist

- [ ] `GET /api.php?__api_route=/health` → 200, both `website.ok` and `system.ok` true.
- [ ] `GET /api.php?__api_route=/settings/public` → 200 JSON settings.
- [ ] `GET /api.php?__api_route=/hero-slides`, `/daily-words`, `/events` → 200 JSON with content.
- [ ] `GET /api.php?__api_route=/diagnostics` without token → 403; with new token → `env_file: ".env.production"`, `app_key_set: true`.
- [ ] `POST /api.php?__api_route=/auth/login` with invalid credentials → 401 (no longer 503 "Sign-in is not configured").
- [ ] Real admin sign-in → `/admin/` dashboard loads; member sign-in → `/portal/`.
- [ ] `/about/`, `/daily-word/30/`, `/events/prophetic-prayer-conference/`, `/gates/`, `/ministry/` → 200 site page (not autoindex).
- [ ] `/api/health` → 200 (only after rewrites are active).
- [ ] `/database/website/altaratthegate_websites.sql`, `/website/installation.sql`, `/.env.production`, `/docs/`, `/backend/`, `/database/` → 403/404, no listing.
- [ ] `/backend/logs/app.log` → 404/403.
- [ ] PHP error log clean; browser console free of failed requests on home, login, admin.
- [ ] No `database/`, `docs/`, `tests/`, `website/`, `frontend/` remain in the web root.

## 7. Rollback

- No database changes were made, so rollback is file-only: re-upload the backed-up `public_html` (or restore the prior `index.html`, `assets/`, `.htaccess`), delete the generated shell folders, and restore the previous `.env.production` if it existed.
- If the new code is uploaded without `.env.production`, sign-in returns 503 and DB-backed content shows defaults; upload the env file to restore.

## 8. Verification performed locally

- `php -l` passed on all changed PHP files.
- `php backend/bin/diagnose.php` against the imported production dumps (`attg_verify_websites` 31 tables, `attg_verify_systems` 35 tables): 27 checks, 0 blocking/action items.
- Production config dry-run (`APP_ENV=production`): `.env.production` loaded, `app_debug=false`, 64-char `APP_KEY`, both DB names/users/passwords set, `API_BASE_URL` query-routed, `DIAG_TOKEN` set, charset `utf8mb4`.
- Local server (built-in PHP, router) smoke tests: API health/settings/hero-slides/events/daily-words/chatbot-config → 200 JSON; shells `/daily-word/30`, `/events/...`, `/gates/...`, `/ministry/missions/...` → 200 HTML; blocked paths (`/.env*`, `/.git/config`, SQL, docs, backend config, dev probe scripts) → 404.
- Auth flow against verification DBs: register 201 → login 200 → `/auth/me` 200 → bad login 401 → logout 200; QA test user removed afterwards.
- Live probe run (`diagnose.php --url=...`): confirmed the 10 live action items in section 1; confirmed functional routes and protected `.env`/log/disabled scripts pass.

## 9. Not verified (requires live access / credentials)

- Uploading files to the live host was not possible from here (no hosting panel/FTP credentials were provided).
- Live sign-in with a real admin/member account after `.env.production` is uploaded.
- Live `.htaccess`/rewrite behavior once the dotfile is actually on the server.
- Live database state for admin account password and any post-breach anomalies.
- Pesapal, SMTP and AI integrations (disabled/unconfigured).

## 10. Pass 2 (2026-12-30 later): office dashboards, website and department management

### Added / changed
- `backend/controllers/OfficeController.php` (new): office overview (role-specific office config, highlights, modules, scoped departments, team, recent activity/giving/messages/prayers), department list, department create/update with per-office permission checks. Offices: `founder` → Vision Bearer's Office (all departments), `board_chair` → Chairman, Board of Directors (all), `committee_chair` → Chairman, Executive Committee (all), `finance_officer` → Finance Office (Finance department only).
- `backend/controllers/WebsiteAdminController.php` (new): admin CRUD for hero slides, national/international gates, missions, leadership, testimonies, announcements, daily words, ministry settings and media library (multipart upload with MIME/size checks, or URL).
- `backend/controllers/ContentController.php`: `adminCreateDailyWord`, settings whitelist extended for chair/finance roles and URL validation.
- `backend/api/index.php`: new routes `GET /admin/office`, `GET/POST /admin/departments`, `PUT /admin/departments/{id}`, `GET /admin/activity`, `GET /announcements`, and CRUD for `/admin/hero-slides`, `/admin/gates/national`, `/admin/gates/international`, `/admin/missions`, `/admin/leadership`, `/admin/testimonies`, `/admin/announcements`, `/admin/daily-words`, `/admin/settings`, `/admin/media`.
- Frontend: `OfficeDashboard` (personal dashboard for each office, shown at `/admin` for the four office roles), `AdminDepartmentsPage`, rewritten `AdminContentPage` (Website Manager tabs: profile, hero slides, gates, missions, leadership, testimonies, announcements, media), `ResourceManager` generic CRUD, rewritten `AdminDailyWordsPage`, role-filtered admin nav in `DashboardLayout`, routes in `App.tsx`. Service worker cache bumped to `altar-v8`. Rebuilt `frontend/dist` → root `index.html` + `assets/index-Cyutl_lD.js` + `assets/index-D43NJLZo.css`.

### Verification performed locally
- `php -l` clean on all changed PHP files; `npx tsc --noEmit` clean.
- API suite against verification DBs: 155 passed, 0 failed (office payloads and module sets per role, department permission matrix, settings validation, daily words, hero slides, gates, missions, leadership, testimonies, announcements + public list, media URL + multipart PNG upload, public endpoints).
- Browser (agent-browser, local PHP server on 127.0.0.1:8099): founder / board_chair / committee_chair / finance logins each render their own dashboard with the right title, modules, scoped departments and nav (finance has no Messages/Users/Chatbot and manages only Finance; board/committee chairs have no Users/Chatbot). Website Manager tabs load real data; profile save, hero slide edit/save ("Hero slide updated."), Departments Manage/save ("Department updated.") all confirmed.
- Deploy package rebuilt: 166 files, no `.env`, `.sql`, `.md`, `.log` or `.zip` files.

### Live deployment (pass 2) — executed 2026-12-30

- Pre-deploy live state: `/health` 200 (both DBs ok), login endpoint working (invalid credentials 401), but `database/`, `docs/`, `tests/`, `website/`, `frontend/`, `scripts/`, `deploy-output/` and root probe/MD files were still in `public_html` (SQL dump was downloadable with 200), old bundle `index-BsyhZEKu.js` served, new office controllers absent.
- FTP actions (no shell access needed; full `public_html` backup zip `/attg-backup-public_html-2026-12-30.zip` already on host):
  - Moved `database/`, `docs/`, `tests/`, `website/`, `frontend/`, `scripts/`, `deploy-output/`, `router.php`, `_t.php`, `php_probe.php`, `api_diagnose.php` and all root `.md` files to `/attg-backup-2026-12-30/`; moved stray home-dir `/C:` folder there too.
  - Uploaded 165 package files (everything except `DEPLOY-README.txt`), with `.htaccess` replaced by the merged hardened version. Live `.env.production` was preserved untouched (2320 bytes, 403 over HTTP).
- Post-deploy live HTTP verification:
  - `/` and shells (`/admin/`, `/login/`, `/daily-word/`, `/give/`, `/portal/`, `/gates/national/`, `/about/`) → 200 HTML; `/` references `assets/index-Cyutl_lD.js` + `assets/index-D43NJLZo.css` (both 200); `service-worker.js` → `altar-v8`.
  - `/api.php?__api_route=/health` → 200 both DBs ok; invalid `/auth/login` → 401 "Invalid email or password." (503 resolved); `/admin/office` without token → 401; public `/announcements`, `/hero-slides`, `/missions`, `/leadership`, `/testimonies`, `/daily-words`, `/events`, `/gates/national`, `/gates/international` → 200; `/diagnostics` without token → 403.
  - `/api/health` rewrite → 200 JSON.
  - Blocked/absent: `/.env`, `/.env.production`, `/.git/config`, `database/`, `docs/`, `tests/`, `website/`, `frontend/`, `backend/` (except `api/index.php`), `backend/controllers/*`, `backend/logs/`, `backend/storage/`, `router.php`, `_t.php`, `php_probe.php`, `api_diagnose.php` → 403 (or SPA shell only for removed paths). No directory listings.
- Office accounts (already existed on live: ids 2 founder, 4 board_chair, 5 committee_chair, 11 finance_officer — all with correct roles; 22 roles and 10 departments present):
  - Set four distinct strong passwords via a one-time key-protected PHP script uploaded over FTP, executed over HTTPS, and deleted immediately after (confirmed gone via FTP and HTTP). Script only allowed those four emails, refused super_admin accounts, wrote audit_logs entries (`office_password_set`), set `user_password_policy.must_change_password=0` and `status=active`. No super_admin account or other user was modified; no records deleted.
  - Live verification: all four accounts log in (200, `must_change_password=false`) and get their own `/admin/office`: founder → `vision_bearer` "Vision Bearer's Office" (gold, 9 modules, all 10 departments manageable); board_chair → `board_chair` "Chairman, Board of Directors" (midnight, 7 modules, 10 departments; `/admin/users` 403); committee_chair → `committee_chair` "Chairman, Executive Committee" (burgundy, 7 modules, 10 departments; `/admin/users` 403); finance → `finance_office` "Finance Office" (emerald, 6 modules, manages Finance only; `/admin/users` 403).
  - Live admin read endpoints (as founder): `/admin/settings` 200 (13 settings), `/admin/hero-slides` 200 (5), `/admin/gates/national` 200 (4), `/admin/gates/international` 200 (5), `/admin/missions` 200 (9), `/admin/leadership` 200 (63), `/admin/testimonies` 200, `/admin/announcements` 200, `/admin/daily-words` 200 (30), `/admin/media` 200, `/admin/activity&limit=5` 200 (5), `/admin/overview` 200.
  - Live browser (agent-browser, fresh session): founder dashboard + Website Manager (9 tabs loaded, 5 hero slides listed), Finance Office dashboard (no Messages/Users/Chatbot nav, only Finance department manageable), Board Chairman and Executive Committee dashboards all render correctly from `https://altaratthegatesministries.org/#/login` with their own passwords.
- Live PHP error log (`/logs/.php.error.log`): no errors from the application during deployment/verification.
- Not exercised against live production (to avoid test data in real content): POST/PUT/DELETE write operations for website content, departments and media upload (those were exercised in full in local verification against the imported production schema; live uploads directory confirmed writable and `is_writable`=true).
- Still outstanding on live: super admin `admin@altaratthegatesministries.org` still has the documented initial password and `must_change_password=true` — sign in at `/#/login` to set a new password (not changed here, per "do not reset existing passwords without authorization"). Old unused bundle files `assets/index-BsyhZEKu.js` and `assets/index-DbMdQtzz.css` remain on disk for rollback; they are no longer referenced.

## 11. Pass 3 (2026-12-30 late): all-dashboard credentials, role fix, missing SQL, re-deploy

### Role bug fixed
- `backend/controllers/ChatbotController.php`: `ADMIN_ROLES` now includes `communications_officer`, `media_manager`, `content_editor` (previously only `super_admin`, `founder`, `executive_director`, `ministry_admin`). Those three roles show the Chatbot link in the dashboard nav, but every `/admin/chatbot*` call returned 403. Found by running the 13-account role matrix locally, fixed, re-tested (0 problems), and deployed live.

### Missing SQL added locally (no database or cPanel edits were made by hand)
- New files in `database/migrations/`:
  - `2026_12_30_office_dashboards_system.sql`: `CREATE TABLE IF NOT EXISTS` for `roles`, `departments`, `chairs`; `INSERT IGNORE` seeds for the 20 dashboard roles, the 10 departments and the 3 chair offices (keyed on their unique columns).
  - `2026_12_30_office_dashboards_website.sql`: same idempotent table creation + role/department/chair seeds for the website database, plus `CREATE TABLE IF NOT EXISTS` for `announcements` and `media_library` (dashboard content tables not covered by the 2026-12-29 migrations).
- Validation (local XAMPP MySQL, scratch databases only): imported both base dumps into scratch `attg_mig_systems` / `attg_mig_website`, then simulated a missing dashboard schema by dropping `departments`, `chairs`, `announcements`, `media_library` and deleting five role rows. Running the new migrations restored every table and seed (counts: system roles 22, departments 10, chairs 3; website roles 20, departments 10, chairs 3), and a second run changed nothing. Both files were also applied to the local verification databases with no errors. Scratch databases were dropped afterwards.
- `database/README_INSTALL.md` and `database/migrations/README.md` updated to list the new files.

### Live state found at the start of pass 3
- The live database retained pass-2 state (founder and board chair logged in with their pass-2 passwords, all 13 users present with correct roles), but `public_html` had reverted to the pre-repair snapshot: old bundle `assets/index-BsyhZEKu.js`, `service-worker.js` at `altar-v7`, controllers without `OfficeController`/`WebsiteAdminController`, old 626-byte `.htaccess`, and `database/`, `docs/`, `tests/`, `website/`, `frontend/`, `scripts/`, `deploy-output/`, `router.php`, probe scripts and root `.md` files publicly reachable again. Cause on the host was not determined (an earlier repair deployment was no longer present).
- Re-applied the repair stepwise over FTP (no cPanel edits):
  - Rebuilt the deploy package (`scripts/build-deploy-package.ps1`): 166 files, includes the ChatbotController fix; no `.env*`, `.sql`, `.md`, `.log` or secret literals.
  - Created `/attg-backup-2026-12-30-redeploy` and moved the exposed dev dirs/files into it (`database`, `docs`, `tests`, `website`, `frontend`, `scripts`, `deploy-output`, `stray-C-folder`, `router.php`, `_t.php`, `php_probe.php`, `api_diagnose.php`, and 7 root `.md` files).
  - Uploaded 165 package files (all except `DEPLOY-README.txt`) with the hardened `.htaccess`; 0 failures. Live `.env.production` untouched.
- Post-redeploy live HTTP checks:
  - `/` references `assets/index-Cyutl_lD.js` + `assets/index-D43NJLZo.css` (both 200), `service-worker.js` = `altar-v8`, `/login/` and `/admin/` shells 200.
  - `/api.php?__api_route=/health` and `/api/health` → 200 (both DBs ok); `/api.php?__api_route=/settings/public` → 200.
  - `docs/...md`, `tests/`, `database/...sql`, `backend/config/database.php`, `.env.production`, `router.php`, `.htaccess` → 403; removed `deploy-output/` and `README.md` return only the SPA shell (2801-byte `index.html`), not listings or content; missing `.js` → 404 JSON-free (no HTML-as-JS).

### All-dashboard account passwords (live, via the app's own API — no direct DB edits)
- The 4 office accounts created in pass 2 kept their passwords (founder, board chair, committee chair, finance — all re-verified login 200, `must_change_password=false`).
- The remaining 8 seeded department accounts (ids 3, 6, 7, 8, 9, 10, 12, 13) had unknown placeholder seed hashes, so they were set through the normal application workflow: founder login → `POST /admin/users/{id}/reset-password` (temporary password, `must_change_password=1`, audit-logged `admin_user_password_reset`) → login with the temporary password → `POST /auth/change-password` (own 20-char password, audit-logged `password_changed`) → fresh login verified (200, `must_change_password=false`, correct role). 8/8 succeeded. Super admin (id 1) was not touched.
- Every one of the 13 accounts now has a unique password. A one-page confidential sign-in sheet was rendered to `dashboard-logins.png` in the working folder (outside the project, repository and deploy package). Temporary files that held the plaintext passwords were deleted afterwards; a scan of the project for all new and old secret values returned no matches.

### Live verification of all dashboards (actually performed)
- API role matrix against `https://altaratthegatesministries.org/api.php?__api_route=`:
  - founder 22/22, executive_director 22/22, ministry_admin 22/22, board_chair 17/17, committee_chair 17/17, communications_officer 20/20, media_manager 18/18, prayer_coordinator 16/16, finance_officer 15/15, events_manager 14/14, daily_word_editor 14/14, missions_manager 14/14 — all 200, **0 problems**.
  - super_admin: login 200; dashboard endpoints are intentionally gated (`password_change_required`) until the first password change, which was not performed (account left untouched).
- Live browser (agent-browser): communications officer signs in and opens `#/admin/chatbot` ("Chatbot workspace", Knowledge/Conversations/Enquiries tabs, settings, test box) — confirming the role fix live; founder signs in and renders "Vision Bearer's Office" with office highlights, office tools, 10 manageable departments, and the full nav.
- Live PHP error log (`/logs/.php.error.log`): unchanged during pass 3 (no new entries).
