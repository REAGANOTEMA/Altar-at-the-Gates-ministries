# Deployment (Production)

## Frontend
```bash
cd frontend
npm ci
npm run build
```
Deploy `frontend/dist` to your web root (or serve via Apache/Nginx). Ensure SPA routing fallback to `index.html`.

### Apache routing

Deploy the included `frontend/public/.htaccess` as the document-root `.htaccess`. It routes `/api/*` to the PHP backend before applying the React SPA fallback, protects private project files, and uses relative rewrites so the app also works from a subfolder. Do not replace it with an SPA-only fallback: that would send API requests to `index.html` instead of PHP.

## Backend (PHP)
- Keep `backend/` deployed alongside frontend (or on same domain).
- Ensure PHP 8.2+, PDO MySQL, curl, openssl enabled.
- Point API at `backend/api/index.php` (rewrite already provided in `backend/api/.htaccess`).
- Protect `.env` from public access.

## .env (production)
- `APP_ENV=production`
- `APP_URL=https://yourdomain.com`
- `FRONTEND_URL=https://yourdomain.com`
- Strong `APP_KEY`, real DB creds, real Pesapal/SMTP creds.
- Never commit `.env`.

## Database
- Import `database/installation.sql` on a fresh DB (or run migrations carefully on existing).
- Import `database/seeds/seed.sql` only once.
- Set up regular backups (mysqldump) and test restore.

## Pesapal go-live
- Switch `PESAPAL_ENV=live` and set live consumer key/secret.
- Confirm callback/IPN URLs are publicly reachable over HTTPS.
- Run a small live test transaction and confirm server-side verification updates status to `completed`.

## Security/ops
- Force HTTPS, HSTS, secure cookies.
- Set correct file permissions; `backend/storage/uploads` writable by web server only.
- Disable PHP error display in production; logs go to server logs.
- Review admin roles and remove unused accounts.
