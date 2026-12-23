# Altar at the Gates Ministries - Installation (XAMPP / cPanel)

## IMPORTANT (fixes `#1046 - No database selected`)
- In phpMyAdmin, **select the target database first** (click the DB name in the left sidebar), then import the matching SQL file.
- OR edit the `USE \`...\`;` line at the top of each SQL file to your real database name.
- cPanel database names are usually prefixed, e.g. `cpuser_altaratthegate_website` and `cpuser_altaratthegate_system`.

## Import order
### Website DB (`altaratthegate_website` or your cPanel-prefixed website DB)
1. `database/website/001_create_website_schema.sql`
2. `database/website/002_seed_website_content.sql`

### System DB (`altaratthegate_system` or your cPanel-prefixed system DB)
1. `database/system/001_create_system_schema.sql`
2. `database/system/002_seed_system.sql`

## Local (XAMPP)
1. Start Apache + MySQL.
2. Project path: `C:\xampp\htdocs\Altar at the Gates ministries`.
3. Copy `.env.example` to `.env` and set DB credentials.
4. Create/import databases in the order above.
5. Verify API: `http://localhost/Altar%20at%20the%20Gates%20ministries/backend/api/index.php/health`
6. Frontend dev: `cd frontend && npm install && npm run dev`
7. Build frontend: `cd frontend && npm run build`

## cPanel / Hosting
1. Create two MySQL databases and a user with privileges to both.
2. Update the `USE` line in each SQL file to the exact cPanel DB names (or select DB in phpMyAdmin before import).
3. Import SQL files in order.
4. Upload project files and create `.env` from `.env.example` with real credentials.
5. Set `PESAPAL_ENABLED=false` until official Pesapal go-live.
6. Confirm `https://yourdomain/api/health`.
7. Change default admin password immediately after first login.

## Default Admin (seeded)
- Email: `admin@altaratthegatesministries.org`
- Password: `ChangeMeNow!123` (CHANGE IMMEDIATELY)

## Notes
- Never commit `.env` or real credentials.
- The shared chat DB password should be rotated before deployment.
- SQL files do not drop tables/databases.
