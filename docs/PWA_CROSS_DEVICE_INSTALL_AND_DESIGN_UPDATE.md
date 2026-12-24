# Altar at the Gates — Cross-device PWA and visual refinement

## What was updated

- Added a responsive install invitation to the public website.
- Added an install action when the browser provides the native `beforeinstallprompt` event (commonly supported by Android Chrome and desktop Chromium browsers).
- Added iPhone/iPad instructions for Safari's Share → Add to Home Screen flow. iOS does not expose the same native install prompt API.
- Added a compact help flow for browsers where the automatic prompt is unavailable.
- Added dismissal memory so the invitation does not repeatedly interrupt visitors.
- Updated the web app manifest with application identity, scope, standalone display, theme colours and separate `any` and `maskable` icons.
- Created 192px, 512px, maskable 512px, Apple touch and 64px favicon PNG files from the ministry's existing transparent logo. The original logo artwork was not redrawn or distorted; the app-icon canvases use a light background to preserve contrast.
- Updated service-worker registration to respect the configured Vite base path.
- Updated the service worker cache version, precaches the app shell safely, deletes older app caches on activation, provides an offline fallback and deliberately excludes API, backend and PHP endpoints from caching.
- Added a MIME type for `.webmanifest` and kept the official ministry logo consistently visible in header, dashboard, footer and authentication screens.
- Refined the homepage hero with slow cinematic light rays, floating light particles, a subtle animated dove motif and responsive typography. Existing slide images and slide content remain in place.
- Updated developer credit to show WhatsApp **0772514889** and **info@reagansoftinnovation.com**. WhatsApp links use the international number `+256772514889`.

## Device installation guidance

### Android phones and tablets

1. Open the ministry website using a current version of Chrome or another browser that supports Progressive Web App installation.
2. Use the Install invitation when it appears. If it does not appear, open the browser menu and look for **Install app** or **Add to Home screen**.
3. Confirm. The app icon should then appear on the home screen or app launcher.

### iPhone and iPad

1. Open the website in Safari.
2. Tap **Share**.
3. Choose **Add to Home Screen** and confirm.

### Windows, macOS, ChromeOS and supported Linux browsers

Use a current Chrome or Edge browser and choose **Install app** from the address bar or browser menu when offered. Browser and desktop-environment support varies.

## Important platform requirements and limits

- PWA installation requires a secure HTTPS origin (localhost is the development exception), a valid manifest, suitable icons and a working service worker. The production domain must serve the manifest and service worker from the intended application scope.
- A PWA is an installable web application, not a native Android APK or an Apple App Store binary. Not every browser/device exposes the same install interface. iOS uses the manual Safari Add to Home Screen flow.
- Installation does not guarantee every website feature works offline. Public shell assets may be available from cache; account login, payments, live data, messaging and other server-dependent functions require connectivity and a working production backend.
- Push notifications are not claimed as enabled by this change. They require a push service, VAPID keys, server-side subscription storage, permission handling and delivery testing.
- Native app-store publication would require separate Android/iOS packaging, developer accounts, platform review and testing.

## Production build and deployment

The source project is in `frontend/`. From a machine with network access and Node.js/npm installed:

```bash
cd frontend
npm ci
npm run build
```

Upload the **contents of `frontend/dist/`** to the website's public document root. Keep the PHP backend and its protected configuration in the locations specified in `docs/webuzo-recovery-and-deployment.md`. Do not expose `.env`, SQL files, logs, source maps or private backend folders publicly. Confirm the site is HTTPS before testing installation.

After deployment, test the manifest, icon URLs, service-worker URL and application start URL from the public domain. If a previous service worker is already installed, close old tabs and reload so the updated worker can activate; clear the old site cache only if an update remains stuck.

## Checks completed in this workspace

- Manifest parsed as valid JSON.
- App icons verified as PNG at 192×192, 512×512, 512×512 maskable, 180×180 Apple touch and 64×64 favicon sizes.
- Service worker JavaScript syntax check passed.
- TypeScript/TSX syntax transpilation passed for 57 source files.
- PHP syntax check passed for all PHP files under `backend/`.

## Checks not completed

- A production Vite build was not completed because npm dependencies could not be downloaded in this environment (registry access/cache unavailable).
- Installation was not tested on physical iOS, Android, Windows, macOS or Linux devices.
- Live database authentication, payment processing, email, push delivery and all server-backed workflows were not re-tested against the production Webuzo server. Those need the production database, PHP extensions, credentials and device/browser testing.
