<#
.SYNOPSIS
  Patch your own Fear & Hunger 2: Termina Android APK with TerminaAdminDebug.js.
.DESCRIPTION
  Safely backs up internal WebView saves (if the APK is debuggable), unpacks with
  apktool, injects plugins/TerminaAdminDebug.js into assets/www/js/plugins.js,
  rebuilds, zipaligns, and signs with your local debug keystore.
  NEVER commit your APK or keystore to git.
.EXAMPLE
  .\scripts\patch_apk.ps1 -ApkPath .\work\base.apk -PackageName chokage.fearandhunger.termina
#>

param(
  [string]$ApkPath = ".\work\base.apk",
  [string]$OutApk = ".\dist\termina-admin-patched.apk",
  [string]$PackageName = "chokage.fearandhunger.termina",
  [string]$Keystore = ".\work\debug.keystore",
  [switch]$BackupSaves,
  [switch]$Install
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$PluginSrc = Join-Path $RepoRoot "plugins\TerminaAdminDebug.js"
$WorkDir = Join-Path $RepoRoot "work\unpacked"
$AlignedApk = Join-Path $RepoRoot "work\aligned.apk"
$UnsignedApk = Join-Path $RepoRoot "work\unsigned.apk"

function Require-Tool([string]$name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    throw "Missing required tool '$name' in PATH. Install JDK + Android build-tools + apktool first."
  }
}

Require-Tool "apktool"
Require-Tool "zipalign"
Require-Tool "apksigner"
Require-Tool "keytool"

if (-not (Test-Path $ApkPath)) {
  throw "Input APK not found: $ApkPath. Pull it from your own device or supply your own copy."
}
if (-not (Test-Path $PluginSrc)) {
  throw "Plugin not found: $PluginSrc"
}

New-Item -ItemType Directory -Force -Path (Join-Path $RepoRoot "work"), (Join-Path $RepoRoot "dist"), (Join-Path $RepoRoot "backups") | Out-Null

if ($BackupSaves) {
  Require-Tool "adb"
  $Stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $TarOut = Join-Path $RepoRoot "backups\saves-$Stamp.tar"
  Write-Host "[1/6] Backing up internal saves via adb exec-out..."
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = "adb"
  $psi.Arguments = "exec-out `"run-as $PackageName tar -cf - app_webview shared_prefs`""
  $psi.RedirectStandardOutput = $true
  $psi.UseShellExecute = $false
  $p = [System.Diagnostics.Process]::Start($psi)
  $fs = [System.IO.File]::Create($TarOut)
  $p.StandardOutput.BaseStream.CopyTo($fs)
  $fs.Close()
  $p.WaitForExit()
  Write-Host "      Saved to $TarOut ($((Get-Item $TarOut).Length) bytes)"
} else {
  Write-Host "[1/6] Save backup skipped (pass -BackupSaves to back up via adb)."
}

Write-Host "[2/6] Unpacking APK with apktool..."
if (Test-Path $WorkDir) { Remove-Item $WorkDir -Recurse -Force }
apktool d -s -f -o $WorkDir $ApkPath

Write-Host "[3/6] Injecting TerminaAdminDebug.js..."
$PluginsDir = Join-Path $WorkDir "assets\www\js\plugins"
$PluginsJs = Join-Path $WorkDir "assets\www\js\plugins.js"
Copy-Item $PluginSrc (Join-Path $PluginsDir "TerminaAdminDebug.js") -Force

$Content = Get-Content $PluginsJs -Raw -Encoding UTF8
if ($Content -notmatch '"name"\s*:\s*"TerminaAdminDebug"') {
  $Entry = ',{"name":"TerminaAdminDebug","status":true,"description":"Touch-friendly Android Admin & Debug Suite (community mod).","parameters":{}}'
  $Updated = $Content -replace '(\s*\];\s*)$', "$Entry`n];`n"
  Set-Content -Path $PluginsJs -Value $Updated -Encoding UTF8 -NoNewline
  Write-Host "      Registered TerminaAdminDebug in plugins.js"
} else {
  Write-Host "      TerminaAdminDebug already present in plugins.js"
}

Write-Host "[4/6] Rebuilding APK..."
apktool b -o $UnsignedApk $WorkDir

Write-Host "[5/6] Aligning & signing APK..."
if (Test-Path $AlignedApk) { Remove-Item $AlignedApk -Force }
zipalign -p -f 4 $UnsignedApk $AlignedApk

if (-not (Test-Path $Keystore)) {
  keytool -genkey -v -keystore $Keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=TerminaMod,O=Community,C=CL"
}
apksigner sign --ks $Keystore --ks-pass pass:android --key-pass pass:android --out $OutApk $AlignedApk
Write-Host "[OK] Patched APK ready: $OutApk"

if ($Install) {
  Require-Tool "adb"
  Write-Host "[6/6] Installing via adb..."
  adb install -r $OutApk
} else {
  Write-Host "[6/6] Install skipped. NOTE: If the existing APK uses a different signature, adb install -r will fail; back up saves first!"
}
