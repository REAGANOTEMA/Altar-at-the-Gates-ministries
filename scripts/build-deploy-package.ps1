param(
    [string]$OutDir = (Join-Path $PSScriptRoot '..\deploy-output'),
    [switch]$IncludeEnv
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$staging = Join-Path $OutDir 'altar-at-the-gates-upload'
$zipPath = Join-Path $OutDir 'altar-at-the-gates-upload.zip'

if (Test-Path $OutDir) { Remove-Item $OutDir -Recurse -Force }
New-Item -ItemType Directory -Path $staging -Force | Out-Null

# Public runtime files and SPA route shells only. No SQL dumps, docs, tests, source or dev scripts.
$files = @('index.html', 'api.php', '.htaccess', 'manifest.webmanifest', 'service-worker.js', 'offline.html')
$dirs = @('assets', 'imgs', 'backend', 'about', 'admin', 'contact', 'daily-word', 'events', 'forgot-password',
          'gates', 'give', 'login', 'ministry', 'partner', 'portal', 'privacy', 'register', 'search', 'terms', 'verses')

foreach ($f in $files) {
    $src = Join-Path $root $f
    if (-not (Test-Path $src)) { throw "Missing required file: $f" }
    Copy-Item $src (Join-Path $staging $f)
}
foreach ($d in $dirs) {
    $src = Join-Path $root $d
    if (-not (Test-Path $src)) { throw "Missing required directory: $d" }
    Copy-Item $src (Join-Path $staging $d) -Recurse
}

# Keep server logs and runtime-only files out of the package.
Get-ChildItem (Join-Path $staging 'backend\logs') -Filter '*.log' -ErrorAction SilentlyContinue | Remove-Item -Force
Get-ChildItem (Join-Path $staging 'backend\logs') -Filter 'php_fatal.log' -ErrorAction SilentlyContinue | Remove-Item -Force
# Remove private env files, diagnostics secrets, runtime uploads, and dev-only helpers if present.
Get-ChildItem (Join-Path $staging 'backend') -Recurse -File -Include '.env', '.env.*', '*.secrets.php', '*.log', 'build_route_shells.php' -ErrorAction SilentlyContinue | Where-Object { $_.Name -ne '.htaccess' } | Remove-Item -Force -ErrorAction SilentlyContinue
Get-ChildItem (Join-Path $staging 'backend\storage\uploads') -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -ne '.htaccess' -and $_.Name -ne '.gitkeep' } | Remove-Item -Force -ErrorAction SilentlyContinue
Get-ChildItem (Join-Path $staging 'backend\storage\private') -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -ne '.htaccess' -and $_.Name -ne '.gitkeep' } | Remove-Item -Force -ErrorAction SilentlyContinue

if ($IncludeEnv) {
    Copy-Item (Join-Path $root '.env.production') (Join-Path $staging '.env.production')
    Write-Host 'WARNING: .env.production (live credentials) included because -IncludeEnv was passed.' -ForegroundColor Yellow
}

@'
Upload the CONTENTS of this folder into the domain document root (public_html).
1. Upload .htaccess and .env.production as well (dotfiles are hidden by default in most file managers).
   - .env.production is NOT in this archive by default; upload it separately from your project folder.
2. Remove from the server if present: database/, docs/, tests/, website/, frontend/, *.md, *.sql, router.php.
3. Back up both databases and the current web root first.
4. After upload, verify:
   - https://<domain>/api.php?__api_route=/health  -> website.ok true, system.ok true
   - https://<domain>/api.php?__api_route=/settings/public -> JSON settings
   - https://<domain>/about/ and https://<domain>/daily-word/30/ -> the site loads (not 404 / not a directory index)
   - https://<domain>/database/website/altaratthegate_websites.sql -> 403 or 404
   - Sign in at https://<domain>/login/ with an existing account.
5. On the server CLI run: php backend/bin/diagnose.php --env=production --url=https://<domain>
'@ | Set-Content -Path (Join-Path $staging 'DEPLOY-README.txt') -Encoding ASCII

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($staging, $zipPath)
Write-Host "Package: $zipPath"
Write-Host ("Files: " + (Get-ChildItem $staging -Recurse -File).Count)
