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
