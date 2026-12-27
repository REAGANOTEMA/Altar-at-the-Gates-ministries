# Webuzo production recovery and deployment

## Important findings from the supplied project

- The archive contains environment templates only, not a live `.env`. Create a fresh production `.env` from `.env.production.example`; never upload real credentials inside a source ZIP.
- The supplied Apache `.htaccess` files contained UTF-8 byte-order marks before the first directive. Some Apache configurations treat that as an invalid directive and can return a 500-class error. The project copies have been rewritten without BOMs.
- The public settings API previously returned the entire private application configuration if the website database connection failed. This has been fixed: it now returns only safe public defaults.
- The production frontend API URL is now resolved from the application base path rather than the current page URL.
- The service worker no longer caches API responses or non-success responses, preventing stale gateway errors from being replayed.

## Required Webuzo settings

In Webuzo, select a supported PHP 8.2+ version and enable at least:

- `pdo_mysql`
- `mbstring` (recommended; basic text fallbacks are included)
- `curl`
- `openssl`
- `fileinfo`
- `json`

Confirm that MySQL/MariaDB is running and that the hosting database user has privileges on both project databases.

## Production `.env`

Create a new `.env` in the website document root using `.env.example` as the template. Do not copy an old development `.env` into production. Set:

- `APP_ENV=production`
- `APP_URL` and `FRONTEND_URL` to the real HTTPS website URL
- `APP_KEY` to a newly generated random secret of at least 32 characters
- `DB_HOST` to the exact database hostname shown by Webuzo (often `localhost`, but use the host's value)
- `DB_WEBSITE_NAME`, `DB_WEBSITE_USER`, `DB_WEBSITE_PASS`
- `DB_SYSTEM_NAME`, `DB_SYSTEM_USER`, `DB_SYSTEM_PASS`

The two database names expected by this project are `altaratthegate_websites` and `altaratthegate_systems`. Confirm the exact names and database-user grants in Webuzo; shared hosts sometimes prefix database names and usernames. For a fresh install, import the matching base dumps in `database/website/` and `database/system/`, then apply the dated migrations in `database/README_INSTALL.md`. For an existing installation, do not re-import base dumps; back up and apply only the additive dated migrations.

Protect `.env` from web access. The updated root `.htaccess` denies dotfiles and private source/config directories. Keep `.env` outside the document root if your hosting layout supports it, and adjust the loader path accordingly.

### Optional AI assistant

The chatbot works in verified-information mode without an OpenAI key. To enable OpenAI's Responses API, configure `OPENAI_API_KEY` and `OPENAI_MODEL=gpt-4o-mini` in the private server environment. Never put the key in JavaScript, HTML, a public source archive, or the database. PHP cURL and outbound HTTPS must work. Apply `database/system/2026_12_24_premium_chatbot.sql` before enabling chatbot administration. Responses use published ministry content as grounding, but no AI can guarantee 100% accuracy; users are instructed to verify important details and avoid sharing private information.

## Deployment layout

1. On the development PC, open `frontend/` and run `npm ci` followed by `npm run build`.
2. Upload the **contents** of `frontend/dist/` into the domain's `public_html` (or configured document root).
3. Upload the project `backend/` directory beside `index.html`, so `public_html/backend/api/index.php` exists.
4. Keep the root `.htaccess` protections from this package, or use the hardened `frontend/public/.htaccess` copied into `dist` (it routes `/api/*` directly to `backend/api/index.php` and blocks private folders).
5. Create a fresh production `.env` in the document root from `.env.production.example`; never upload real credentials inside the source archive.
6. Upload `imgs/` and any other static image folders referenced by the built frontend if they are not already present in `dist`.
7. Apply the system migrations in this order: `2026_05_24_repair_system.sql`, `2026_12_24_notifications_and_security_system.sql`, `2026_12_24_notification_reads.sql`, `2026_12_24_premium_chatbot.sql`, then `2026_12_24_account_security.sql`. Apply the two dated website migrations after the website base schema.

The archive also contains root-level compiled assets from an earlier build for compatibility. Those compiled assets do not include the latest TypeScript source repairs. Do not deploy that old root `index.html`/`assets/` set as the final updated frontend. If you prefer a project-root layout, first copy the freshly generated `frontend/dist/` contents into the project root (replacing the old `index.html` and assets), then keep `api.php`, the hardened root `.htaccess`, `imgs/`, `manifest.webmanifest`, `service-worker.js` and `backend/` beside them. Do not upload only frontend files without the PHP backend.

## Verification

1. Open `https://YOUR-DOMAIN/api/health`.
2. Confirm the JSON response shows `website.ok: true` and `system.ok: true`.
3. Open `https://YOUR-DOMAIN/api/settings/public` and confirm it returns only public ministry settings.
4. Open `https://YOUR-DOMAIN/api/hero-slides` and confirm it returns JSON.
5. Test login with an existing authorized account. The seeded administrator is `admin@altaratthegatesministries.org`; its initial password is `ChangeMeNow!123` and must be changed immediately after first login.
6. Confirm failed-login throttling is active by ensuring the system migration `2026_12_24_notifications_and_security_system.sql` has created `login_attempts`.
7. Review Webuzo Apache/PHP error logs if any request still returns 500 or 503.

A 503 generated by Webuzo/PHP-FPM cannot be conclusively repaired from application files alone. If `/api/health` itself returns a Webuzo HTML error page, ask the host to check PHP-FPM, Apache/Nginx upstream status, account resource limits and MySQL service health.

## Security actions

Do not include real `.env` files in source archives. Treat any database password or API key pasted into a chat, ticket, or source file as exposed: rotate it before production use, then update the private server `.env`. Also rotate `APP_KEY` and any active Pesapal or SMTP credentials if they were disclosed.

## Premium visual update
The latest source includes the upgraded navy/royal-gold visual system, subtle Uganda and Israel-inspired colour accents, improved footer/developer credit layout, mobile spacing and refreshed login screen. Rebuild the frontend on Windows after `npm ci` so these source changes are included in the deployed `dist` output.

## Scope and verification limits

The in-app dashboard notification feed and per-user read tracking are included. Browser push delivery is not yet wired to a VAPID sender, and the password-reset endpoint is administrator-assisted rather than a verified automatic email reset. Do not advertise either capability as fully operational until its provider/configuration and end-to-end tests are complete.
