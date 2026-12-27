# Altar at the Gates — production repair (partial)

## Changes
- backend/config/bootstrap.php: select one environment file; production defaults to .env.production; development requires APP_ENV=development in the server process. No HTTP host based environment selection or cross-file merging. Process environment values take precedence.
- backend/config/config.php: removed guessed database host, database names and root credentials. Requires explicit DB_HOST and DB_WEBSITE_* / DB_SYSTEM_* settings.
- backend/config/database.php: removed guessed database/user combinations and cross-database fallback; retains separate connections for the existing website and system schemas, using the configured credentials only.
- backend/api/index.php: removed exception debug details from API responses.
- .htaccess: deny private paths before serving existing files; route API before directory checks; block diagnostic/test scripts; missing static assets return 404 instead of HTML.
- frontend/src/services/api.ts: reject successful non-JSON API responses.

## Verification
PHP syntax: all 18 PHP files passed after correction. TypeScript compilation passed during npm run build; Vite build FAILED because the uploaded dependencies lacked the Linux Rollup native package. Offline npm ci also failed (uncached package). Existing root compiled assets are unchanged, so frontend source changes are NOT in the existing compiled bundle. A clean build is required. No live database, login, dashboard, API or browser tests were possible. This is not a complete end-to-end audit or a certified production-ready release. No SQL was run or changed.

## Hosting deployment
1. Back up the live site and both databases before changes. Keep a private copy of the current production environment file. This archive contains server secrets; never publish the ZIP or expose .env files. Rotate any credentials exposed publicly.
2. Confirm with your hosting provider the actual MySQL host, port, exact database names, users and grants for both schemas. The supplied production file specifies localhost; this is valid on many hosts, but was not verified. Do not replace it merely because it says localhost.
3. Set the verified values in .env.production on the server (or the hosting process environment). Keep it outside the public document root where possible; the supplied loader expects it at the project root. Ensure Apache honors .htaccess, and PHP has pdo_mysql enabled. APP_ENV must be production or unset in the hosting process. Do not set VITE_ variables to secrets.
4. On a trusted development machine with internet access, open frontend, run npm ci then npm run build. Copy the CONTENTS of frontend/dist to the public project root, preserving backend, api.php and the root .htaccess. Review generated index.html and assets together. Deploy as one release; do not copy node_modules or .git to the public server. This archive contains existing compiled assets, not a newly built release.
5. Ensure backend/logs is writable only by the application and not publicly accessible. Restrict .env.production and other private files to the hosting account/PHP process. Set display_errors=Off and log_errors=On in hosting PHP settings. Enforce HTTPS at the host. For Nginx, configure equivalent private-path denial and API routing; .htaccess applies only to Apache.
6. Check GET /api/health returns JSON and both database statuses are ok. The endpoint may return HTTP 200 even if a database is unavailable; inspect both status fields. Check /api/settings/public and /api/hero-slides for JSON. Do not post credentials or diagnostic tokens in public.
7. Test login with existing authorized accounts, each role's dashboard, permissions, forms, navigation and logout in a staging environment first. Check refresh on nested routes, JS/CSS content types, mobile layouts and service-worker cache. Test writes only with approved test records. Verify password reset and email delivery separately. Check private logs for errors.
8. Roll back the code release if verification fails; do not restore over new live data without a reviewed recovery plan.

## Remaining work
Live hostname/grants and schema compatibility are unverified. Authentication, rate limiting, CSRF, all dashboard CRUD, payment/email integrations and mobile behavior need a full application-level review and staging tests. No migrations are supplied because the live schema was not available. Existing SQL files are preserved; do not blindly re-import them into a live database.
