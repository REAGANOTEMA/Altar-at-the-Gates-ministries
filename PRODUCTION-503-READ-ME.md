# Production 503 repair — Altar at the Gates Ministries

This is a partial code repair, NOT a verified live release. The live server was not accessible. No database records or schemas were changed. Existing compiled frontend assets are retained; the source build could not complete because dependencies are missing in this environment.

## Changes in this revision
- .htaccess: corrected literal escaped newline in the asset 404 rule and regex escaping; block direct backend PHP execution.
- backend/controllers/common.php: cache table metadata separately per PDO connection.
- backend/config/database.php: record numeric driver error code privately for troubleshooting.
- router.php: deny private files in the local development router.
- This document.

## Diagnose the live 503 before changing credentials
1. Back up the live files and both databases. Keep the archive and .env.production private. Deploy to staging first. Do not publish the ZIP.
2. Confirm PHP is running for api.php and PDO MySQL is enabled in the hosting PHP selector. This environment has no pdo_mysql, so database connectivity could not be tested here.
3. Check https://altaratthegatesministries.org/api/health in a browser. It should return JSON with db.website.ok and db.system.ok. HTTP 200 alone is not success. If it returns an HTML 503, contact hosting support with the time and request URL: the request may be failing before PHP. Check hosting resource limits, PHP-FPM and web server error logs. If JSON says false, check the private backend/logs/app.log and hosting PHP error log. Ensure the PHP account can read .env.production and write backend/logs; never make directories world-writable. Confirm exact database names, users, privileges, host and port in the hosting panel. localhost is retained, not verified.
4. The app expects DB_HOST, DB_PORT, DB_WEBSITE_NAME/USER/PASS and DB_SYSTEM_NAME/USER/PASS in .env.production, or process environment overrides. Remove stale process overrides. Do not share passwords in chat. Ensure APP_KEY is stable and private. Do not reset accounts.
5. If health succeeds, check /api/settings/public and /api/chatbot/config return JSON. Test login with an authorized account, then each dashboard and chatbot. Chatbot AI additionally requires a server-side OPENAI_API_KEY; the supplied environment has no AI key. The message endpoint has a non-AI verified-response fallback, but cannot guarantee live service. ERR_CONNECTION_CLOSED can also be caused by a proxy, timeout or hosting resource limit.
6. If schema errors occur, compare the actual live schema with the supplied SQL and migrations before importing anything. No SQL was executed or added in this revision. Do not import the full schema over live data.
7. On a trusted machine with internet, run npm ci and npm run build in frontend. Deploy the contents of frontend/dist together to the web root, keeping api.php, backend, .htaccess and private configuration. Existing root assets are from the previous build. Do not publish node_modules or .git. Ensure Apache mod_rewrite and AllowOverride are enabled. Nginx requires equivalent routing and private-file restrictions.
8. If the live site still fails, send the redacted health JSON and relevant private log error code (no passwords, tokens or user data). Hosting access is needed to verify the actual connection and fix server-side failures.
