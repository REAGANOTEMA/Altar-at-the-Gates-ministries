# Installation (Local / XAMPP)

## Prerequisites
- XAMPP (Apache + MySQL/MariaDB) with PHP 8.2+
- Node.js 18+ (for frontend build/dev)

## Steps
1. Place project in `C:\xampp\htdocs\Altar at the Gates ministries`.
2. Start Apache and MySQL in XAMPP.
3. Create DB and tables:
   - phpMyAdmin > Import > `database/installation.sql`
   - then import `database/seeds/seed.sql`
4. Copy `.env.example` to `.env` and set:
   - `APP_KEY` (long random string)
   - `DB_*` credentials
   - `APP_URL` / `FRONTEND_URL`
5. Install frontend deps:
   ```powershell
   cd "C:\xampp\htdocs\Altar at the Gates ministries\frontend"
   npm install
   npm run dev
   ```
6. Open `http://localhost:5173` (dev) or build for production (`npm run build`).

## First Super Admin
Register a normal account via `/register`, then run in SQL:
```sql
INSERT IGNORE INTO user_roles (user_id, role_id, created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='super_admin'
WHERE u.email='YOUR_ADMIN_EMAIL';
```
Login and open `/admin`.

## Pesapal (when ready)
Set in `.env`:
- `PESAPAL_ENV=sandbox` (then `live`)
- `PESAPAL_CONSUMER_KEY`, `PESAPAL_CONSUMER_SECRET`
- `PESAPAL_IPN_ID` (optional; auto-registered if blank)
- `PESAPAL_CALLBACK_URL` = your public callback URL

## Troubleshooting
- **API 500 / DB not configured**: confirm `.env` DB values and that SQL was imported.
- **CORS in dev**: use Vite dev server (proxy configured) on port 5173.
- **Login fails**: ensure `users` table exists and `APP_KEY` is set.
- **Pesapal**: keep credentials server-side only; verify in sandbox before live.
