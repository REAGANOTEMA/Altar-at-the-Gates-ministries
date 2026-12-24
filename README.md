# Altar at the Gates Ministries Uganda (altaratthegatesministries.org)

## Structure (as requested)
- `website/` = everything to upload/run for the website (React TSX frontend, PHP API, .htaccess, database folder, docs)
- `system/` = SQL only (install/seed/full SQL for the system)

## Works on localhost (XAMPP) and hosting
### Localhost
1. Put project at `C:\xampp\htdocs\Altar at the Gates ministries`.
2. Import `system/sql/full_install.sql` in phpMyAdmin (or `system/full_install.sql`).
3. Copy `website/.env.example` to `website/.env` and set DB/APP_KEY. For localhost you may set `APP_URL=http://localhost/Altar%20at%20the%20Gates%20ministries/website` and `FRONTEND_URL=http://localhost:5173`.
4. Dev:
   - `cd website/frontend && npm install && npm run dev`
   - Vite proxies `/api` to local PHP.
5. Production build for localhost Apache: `cd website/frontend && npm run build` then serve `website/frontend/dist` (or copy dist contents to web root).

### Hosting (altaratthegatesministries.org)
1. Upload contents of `website/` to your domain document root.
2. Build frontend locally: `cd website/frontend && npm install && npm run build` and upload `frontend/dist/*` to the document root (keep `backend/` and `api.php` uploaded too).
3. Create MySQL DB/user in hosting panel; import `system/sql/full_install.sql`.
4. Copy `.env.example` to `.env` (in website root) and set production values (DB, APP_KEY, Pesapal, SMTP). Domain is pre-set to `https://altaratthegatesministries.org`.
5. Ensure HTTPS is active. API routes: `/api/*` (rewritten by `.htaccess`) and callback `/api/donations/callback`.

## Pesapal
- Set sandbox keys first, test, then switch to live. Server verifies transactions (no fake confirmations).

## Admin setup
Register first user, then run:
```sql
INSERT IGNORE INTO user_roles (user_id, role_id, created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='super_admin' WHERE u.email='YOUR_EMAIL';
```

## Notes
- Official images/videos are uploaded later; premium branded placeholders are in place for all media (including leadership/board/committees/members).
- Do not commit `.env` or secrets.

## Cross-device installable app

The frontend includes a Progressive Web App manifest, platform-sized ministry icons, a service worker, offline shell fallback and an install prompt with Android/desktop browser and iPhone/iPad Safari instructions. See `docs/PWA_CROSS_DEVICE_INSTALL_AND_DESIGN_UPDATE.md` for platform requirements and deployment steps.

Build the frontend before publishing: `cd frontend && npm ci && npm run build`. Upload the contents of `frontend/dist/` to the public document root; do not publish the TypeScript source tree directly. PWA installation requires HTTPS. The PWA is not a native Play Store/App Store package.
