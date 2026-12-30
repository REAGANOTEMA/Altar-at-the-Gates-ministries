# Altar at the Gates Ministries — repair report

## Changes made

1. Removed UTF-8 byte-order marks from Apache `.htaccess` files. These can make Apache interpret the first directive as invalid and return a 500-class response.
2. Hardened the root and frontend deployment `.htaccess` rules: API routes go to PHP before the React fallback; dotfiles, SQL dumps, source folders and private backend configuration/log folders are blocked from web access.
3. Added upload-directory rules to prevent uploaded PHP/script files from executing.
4. Fixed the dangerous `/api/settings/public` fallback. It previously returned the entire application configuration—including database, JWT, Pesapal, SMTP and AI secrets—if the website database was unavailable. It now returns only safe public ministry defaults.
5. Changed database health responses so they no longer expose database names, hostnames, usernames or raw PDO errors.
6. Changed production API URL resolution so API requests target the application root instead of resolving relative to a nested page URL.
7. Improved frontend handling of non-JSON 500/503 gateway pages so users receive a clear service-unavailable message instead of a raw HTML error page.
8. Updated the service worker so it never caches API responses or non-success gateway responses.
9. Added true transparent PNG logo artwork derived from the supplied official logo, while preserving the original SVG artwork separately. Added PNG app icons at 192px and 512px for better iOS/Android install compatibility.
10. Updated header, footer and dashboard logo references to use the transparent logo asset.
11. Improved mobile footer spacing and wrapping, retained Reagansoft developer credit/contact links, and added subtle Uganda- and Israel-inspired decorative details.
12. Replaced the dashboard's decorative notification dot in source with a real red numbered unread badge, notification dropdown, mark-read actions, 30-second refresh and supported app-badge API integration.
13. Added role-targeted daily-word/event notifications for members and a non-destructive SQL migration for per-user notification read state.
14. Added Webuzo-specific production configuration and recovery instructions.

## Validation performed

- PHP syntax check: all 11 PHP files passed.
- TypeScript project check: `tsc -b` passed.
- JavaScript syntax check: service worker and current root production bundle passed.
- PWA manifest JSON validation: passed.
- Key Apache/service-worker/manifest files: checked to be free of UTF-8 BOMs.
- Local API smoke tests: `/api/health`, `/api/settings/public`, and `/api/hero-slides` returned JSON responses; public settings and hero slides returned HTTP 200.

## Validation limits

- The analysis runtime does not have the `pdo_mysql` or `mbstring` PHP extensions, so I could not verify a live MySQL connection, registration or login against the user's actual hosting databases.
- The ZIP's bundled `node_modules` contained Windows-specific Rollup native binaries. TypeScript validation passed, but a fresh Vite production build could not be completed in this Linux environment. Run `npm ci` and `npm run build` on the Windows development PC before deploying the updated frontend source.
- A Webuzo-generated HTML 503 page can also indicate PHP-FPM/Apache upstream failure or account resource limits. No source-code change can repair a PHP service that the hosting platform itself is not running.

## Required before production deployment

1. Rotate every credential contained in the uploaded `.env` file: both database passwords, `APP_KEY`, and any active Pesapal, SMTP or AI-provider keys. The supplied `.env` is intentionally excluded from the repaired ZIP.
2. Create a new production `.env` from `.env.production.example`. Use the exact DB hostname, database names, usernames and grants shown in Webuzo. Set `APP_ENV=production`, the real HTTPS `APP_URL`/`FRONTEND_URL`, and a newly generated random `APP_KEY` of at least 32 characters.
3. Enable PHP 8.2+ and the `pdo_mysql`, `mbstring`, `curl`, `openssl`, `fileinfo` and `json` extensions in Webuzo.
4. Build the frontend on Windows using `npm ci` then `npm run build`; deploy `frontend/dist` contents to the document root and place the `backend/` folder beside it.
5. Import `database/system/2026_12_24_notification_reads.sql` into the system database to enable per-user notification read tracking.
6. Verify `/api/health`, `/api/settings/public`, `/api/hero-slides` and login on the live domain. If `/api/health` itself still returns Webuzo HTML 503, ask hosting support to inspect PHP-FPM, Apache/Nginx upstream status, MySQL service health and account resource limits.

Department-specific email addresses should only be published after those mailboxes or aliases have actually been created in Webuzo. The general ministry mailbox remains the configured public contact address.

## Premium design refinement (2026-12-24)
- Refined global ministry colour tokens with deep navy, royal blue, restrained gold, Uganda flag colours and Israel-inspired blue/white details.
- Added subtle heavenly atmospheric lighting and restrained particle texture utilities with reduced-motion support.
- Reworked footer visual hierarchy, flag ribbon, developer credit panel, social-link interactions and narrow-screen spacing.
- Improved login page visual presentation and switched its mark to the transparent ministry PNG.
- Added touch-target, focus-visible, typography and responsive spacing refinements.
- TypeScript project build check (`tsc -b --pretty false`) passes after these source edits.
- Full Vite production build remains blocked in this Linux runtime because the supplied `node_modules` lacks the Linux Rollup optional binary (`@rollup/rollup-linux-x64-gnu`). Reinstall dependencies on the target Windows build machine with `npm ci`, then run `npm run build`.

## Administrator account evidence
The supplied SQL seeds one account only: `admin@altaratthegatesministries.org` (Ministry Super Admin). The installation README documents its initial password as `ChangeMeNow!123`; change it immediately after first login. No individual board-office or department accounts were present in the supplied seed data, so none have been invented or represented as working accounts. Create those accounts through the authorised user-management workflow after deployment.

## Additional source audit and repairs — 2026-12-24

The latest `Altar_at_the_Gates_PREMIUM_REFINED.zip` was re-opened and audited. The following additional issues were corrected in the source:

1. Added UTF-8 text helper fallbacks for the small number of `mbstring` operations used by registration and the ministry chatbot. This prevents fatal `undefined function mb_*` errors on hosts where `mbstring` is not enabled.
2. Added failed-login throttling (10 failed attempts per identifier/IP in a rolling 15-minute window) using the `login_attempts` table from `2026_12_24_notifications_and_security_system.sql`.
3. Tightened CORS same-host checks. The former substring/prefix approach could trust deceptive hosts such as `localhost.attacker.example`; the new check compares parsed host and port values.
4. Corrected avatar upload storage to use the configured protected `backend/storage/uploads/avatars` directory and the configured public URL. The previous path pointed to a different, unprotected directory and generated a relative URL that could fail.
5. Hardened the hero slider against an API response containing zero active slides and against a slide index that becomes out of range after slide data changes.
6. Corrected password-reset wording in the frontend and API. The current endpoint is administrator-assisted; it does not send an automated reset email, so the interface no longer promises that a link will be sent.
7. Ensured both project-root and frontend service workers bypass `/api` and backend requests so they cannot cache API responses, and bumped the cache version so installed clients receive the updated worker.
8. Corrected the social-sharing image metadata to reference the transparent PNG logo that actually exists in the deployed image directory.
9. Rewrote database installation instructions to reference the actual two-database SQL dumps and dated migrations included in this archive, with separate instructions for fresh and existing installations.

## Additional validation performed

- PHP syntax: all 11 PHP files passed `php -l` after the additional edits.
- TypeScript/TSX syntax transpilation: 56 source files parsed with zero syntax errors. This is a syntax check, not a full TypeScript type check.
- CSS parsing: `frontend/src/styles/index.css` and `assets/altar-overrides.css` parsed successfully.
- JSON: both PWA manifests parsed successfully.
- JavaScript syntax: the service worker and Vite config passed `node --check`.
- Static asset references: no missing local image references were found in the frontend source.
- Local HTTP smoke tests: `/api/health`, `/api/settings/public`, and `/api/hero-slides` returned JSON with HTTP 200. With the local runtime's missing MySQL PDO driver, health correctly reported both databases unavailable, public settings returned safe defaults, and hero slides returned an empty list. `/api/auth/login` returned HTTP 503 because no database connection was possible.
- Seed administrator password hash: verified against the documented initial password `ChangeMeNow!123`. This verifies the hash in the supplied SQL file only; it does not verify a live login.
- CORS: exact local development and same-host origins were accepted; a deceptive `localhost.attacker.example` origin was not granted an allow-origin header.

## Remaining verification and deployment requirements

- This runtime has no PDO database drivers, including `pdo_mysql`; therefore registration, login, role loading, token-backed `/auth/me`, and authenticated dashboards could not be executed against MySQL.
- The package registry was unreachable (`EAI_AGAIN`) during `npm ci`. The full TypeScript type-check and Vite production build could not be completed here. On the development PC, run `npm ci` and `npm run build` inside `frontend/`, then deploy the generated `frontend/dist/` contents with the PHP backend.
- The live Webuzo/PHP-FPM/MySQL environment has not been accessed or tested.
- Browser push delivery is not wired to a VAPID sender. In-app notifications and read tracking are implemented, but do not treat Web Push as live.
- Automated password-reset email delivery is not implemented. The current reset endpoint is administrator-assisted.
- The current dashboards provide role-gated overview and core management pages, but not every conceivable ministry workflow or full edit/delete/media/publishing lifecycle has been implemented or end-to-end tested.

No destructive database statements were added. Do not claim zero runtime errors or fully working live login until the production database migrations, PHP extensions, frontend build and live authentication tests have all passed.

## Production repair and deployment — 2026-12-30

### Root cause confirmed on live
- `https://altaratthegatesministries.org/api.php/health` and `/api.php?__api_route=/health` returned `200 application/json` with both databases OK, while `/api/health`, `/about`, `/login`, `/admin` returned LiteSpeed `404 Not Found`.
- Root `.htaccess` rewrite/security rules are not being honored by the live server: `/backend/logs/app.log` was publicly downloadable (`200 text/x-log`), security headers were absent, and dev scripts `/php_probe.php` and `/_t.php` were web-accessible.
- Because `/api/*` is not rewritten on live, the frontend's former `/api` base and 404-triggered fallback caused every API request to fail once before retrying.

### Code and deployment changes
- Centralized environment loading in `backend/config/bootstrap.php` and `backend/config/config.php`: single env file selected by `APP_ENV` (`production` → `.env.production`, `development`/localhost → `.env.local`), optional `APP_ENV_FILE` pointing outside web root, process environment wins, no cross-env merging. Added `APP_ENV`, `API_BASE_URL`, `DB_CHARSET`, `DB_SOCKET`, `APP_PRIVATE_DIR`, cPanel `DB_CPANEL_PREFIX`. Kept live-safe fallbacks so existing production DB credentials continue to work without exposing them in reports.
- `backend/config/database.php`: removed blind multi-host fallback, added socket support and explicit config guard.
- `backend/middleware/auth.php`: JWT verification now fails closed when `APP_KEY` is missing or shorter than 32 characters.
- `backend/api/index.php`: generic public 5xx/4xx error responses; 500 exceptions never leak `$e->getMessage()`; `/diagnostics` requires `DIAG_TOKEN` via `X-Diag-Token` header only and returns redacted output.
- Public scripts `api_diagnose.php`, `php_probe.php`, `_t.php`: replaced with 404 stubs; `.htaccess` now explicitly blocks `api_diagnose.php`; `app_log()` writes outside `DOCUMENT_ROOT` (`.altar_private_storage` / `APP_PRIVATE_DIR`) and redacts credential-like context keys. Moved legacy public `backend/logs/app.log` out of the web root locally; delete/deny it on live.
- Added CLI-only `backend/bin/diagnose.php`: checks PHP/extensions, config, both DB connections and required tables, private logging, public log exposure, `.htaccess`, disabled public scripts and optional `--url` HTTP probes. Prints PASS/FAIL/WARNING/ACTION REQUIRED without passwords.
- `frontend/src/services/api.ts`: production default is `/api.php?__api_route=...` (unless `VITE_API_BASE_URL` is explicitly set); dev uses `/api` via Vite proxy. Updated direct `fetch` callers in `DailyWordDetailPage.tsx`, `MemberProfilePage.tsx`, and added `onError` fallback in `MediaPlaceholder.tsx` so missing DB image paths show the existing placeholder instead of a broken image.
- Rebuilt frontend (`npm run lint`, `npm run build`) and published root `index.html`, `assets/index-BsyhZEKu.js`, `assets/index-DbMdQtzz.css`, `service-worker.js`, `manifest.webmanifest`, `offline.html`.
- Added 32 static `index.html` route shells for declared SPA routes (`/about`, `/login`, `/admin`, `/portal`, etc.) using absolute `/assets/` paths so direct URL navigation works even if the host ignores `.htaccess`. Dynamic slug routes still require server-side SPA rewrite.
- Updated `router.php` to route `/api` and `/api.php` to `api.php` and serve static route shells during local PHP built-in server tests.

### Verified locally (production schema/data dumps + additive reconcile migrations)
- `attg_verify_websites` (31 tables) and `attg_verify_systems` (35 tables) imported from `database/website/altaratthegate_websites.sql`, `database/system/altaratthegate_systems.sql`, and both `2026_12_29_production_reconcile_*.sql` migrations with exit code 0.
- `php backend/bin/diagnose.php` against verification DBs: 24 checks, 0 blocking/action items.
- Built-in PHP server smoke tests passed: `/api.php/health`, `/api.php?__api_route=/settings/public`, `/hero-slides`, `/events`, `/chatbot/config`, `POST /chatbot/message`, register (201), duplicate register (409), invalid login (401), valid login (200), `/auth/me`, `/auth/profile`, `/auth/logout`, `/about` and `/admin` shells (200), disabled dev scripts (404).
- Simulated production config (`APP_ENV=production`) resolved `altaratthegate_websites`/`altaratthegate_systems` with credentials set and `app_debug=false`.
- `npm run lint` and `npm run build` passed on Windows; PHP `php -l` passed on all changed PHP files.

### Required live deployment steps
1. Back up both production databases and the entire current web root before uploading. Do not drop, truncate, or reset admin accounts.
2. Upload all changed root files, `assets/index-BsyhZEKu.js`, `assets/index-DbMdQtzz.css`, `backend/` changes, `.htaccess`, and the static route directories. Remove stale `assets/index-DzqWgeMv.js` and `assets/index-DLtAnm_5.js` after confirming the new bundle loads.
3. Delete or move `backend/logs/app.log` out of the public web root on live. Confirm `/backend/logs/app.log`, `/api_diagnose.php`, `/php_probe.php`, `/_t.php`, `/.env`, `/.env.production` all return 403/404.
4. Keep `.env.production` (or configure `APP_ENV_FILE` outside the document root) with `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY` >= 32 chars, exact production DB names/users/passwords, and `API_BASE_URL=https://altaratthegatesministries.org/api`. Do not publish secrets or `DIAG_TOKEN` in URLs.
5. In hosting panel, upload dotfiles including `.htaccess` and enable Apache/LiteSpeed `.htaccess` processing (`AllowOverride All`, `mod_rewrite` / LiteSpeed rewrite). If `.htaccess` can be enabled, `/api/*` and all dynamic SPA slugs will work normally; static route shells already cover declared non-slug routes.
6. On the server CLI, run `php backend/bin/diagnose.php --url=https://altaratthegatesministries.org` (add `--env=production` if `APP_ENV` is not set in shell). Every DB/table check must be PASS.
7. Verify live `/api.php/health`, `/api.php?__api_route=/settings/public`, `/about`, `/login`, `/admin`, and a real admin login. Investigate `chatbot_limit_check_failed {"error":"RuntimeException"}` from the prior live log if it recurs after deployment; it was not reproducible against the local verification dumps.

### Rollback
- Restore the pre-deployment web-root backup and keep the databases untouched; no schema destructive changes were made. If only the frontend bundle needs rollback, restore the previous `index.html` and `assets/index-DzqWgeMv.js` and point `index.html` back to it.
