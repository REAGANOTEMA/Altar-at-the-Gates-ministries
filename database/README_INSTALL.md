# Altar at the Gates Ministries - Installation (XAMPP / cPanel)

## Local (XAMPP)
1. Ensure Apache + MySQL are running.
2. Keep project at `C:\xampp\htdocs\Altar at the Gates ministries`.
3. Copy `.env.example` to `.env` and set DB credentials (local XAMPP can use root/empty).
4. Create/import databases:
   - `database/website/001_create_website_schema.sql`
   - `database/website/002_seed_website_content.sql`
   - `database/system/001_create_system_schema.sql`
   - `database/system/002_seed_system.sql`
5. Verify API: `http://localhost/Altar%20at%20the%20Gates%20ministries/backend/api/index.php/health`
6. Frontend dev: `cd frontend && npm install && npm run dev`
7. Build frontend: `cd frontend && npm run build`

## cPanel / Hosting
1. Create two MySQL databases and one user with privileges to both (or two users).
2. Import the same SQL files in phpMyAdmin (website DB first two, system DB last two).
3. Upload project files to domain root (or configured subdir).
4. Create `.env` from `.env.example` with REAL hosting DB credentials and APP_URL/FRONTEND_URL.
5. Set `PESAPAL_ENABLED=false` until official Pesapal go-live.
6. Confirm `https://yourdomain/api/health` and `https://yourdomain/backend/api/index.php/health`.
7. Change default admin password immediately after first login.

## Default Admin (seeded)
- Email: `admin@altaratthegatesministries.org`
- Password: `ChangeMeNow!123` (CHANGE IMMEDIATELY)

## Notes
- Never commit `.env` or real credentials.
- The shared chat password should be rotated before deployment.
