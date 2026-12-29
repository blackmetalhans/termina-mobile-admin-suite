<#
.SYNOPSIS
  Patch your own Fear & Hunger 1 or 2: Termina Android APK with TerminaAdminDebug.js.
.DESCRIPTION
  Safely backs up internal WebView saves (if the APK is debuggable), unpacks with
  apktool, auto-detects `assets\www` vs `www`, injects plugins/TerminaAdminDebug.js
  into plugins.js without BOM, rebuilds, zipaligns, and signs with your local debug keystore.
  NEVER commit your APK or keystore to git.
.EXAMPLE
  .\scripts\patch_apk.ps1 -ApkPath .\work\base.apk -PackageName chokage.fearandhunger.termina
  .\scripts\patch_apk.ps1 -ApkPath .\work\fh1.apk -PackageName com.chokage.fearandhunger -OutApk .\dist\fh1-admin-patched.apk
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

function Assert-LastExit([string]$step) {
  if ($LASTEXITCODE -ne 0) {
    throw "$step failed with exit code $LASTEXITCODE"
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
  $psi.RedirectStandardError = $true
  $psi.UseShellExecute = $false
  $p = [System.Diagnostics.Process]::Start($psi)
  $fs = [System.IO.File]::Create($TarOut)
  $p.StandardOutput.BaseStream.CopyTo($fs)
  $fs.Close()
  $errText = $p.StandardError.ReadToEnd()
  $p.WaitForExit()
  $len = (Get-Item $TarOut).Length
  if ($p.ExitCode -ne 0 -or $len -eq 0) {
    throw "Save backup failed (exit=$($p.ExitCode), bytes=$len). $errText"
  }
  Write-Host "      Saved to $TarOut ($len bytes)"
} else {
  Write-Host "[1/6] Save backup skipped (pass -BackupSaves to back up via adb)."
}

Write-Host "[2/6] Unpacking APK with apktool..."
if (Test-Path $WorkDir) { Remove-Item $WorkDir -Recurse -Force }
apktool d -s -f -o $WorkDir $ApkPath
Assert-LastExit "apktool d"

Write-Host "[3/6] Injecting TerminaAdminDebug.js..."
$RootA = Join-Path $WorkDir "assets\www"
$RootB = Join-Path $WorkDir "www"
if (Test-Path (Join-Path $RootA "js\plugins.js")) {
  $WwwRoot = $RootA
} elseif (Test-Path (Join-Path $RootB "js\plugins.js")) {
  $WwwRoot = $RootB
} else {
  throw "Could not find assets\www\js\plugins.js or www\js\plugins.js inside unpacked APK."
}

$PluginsDir = Join-Path $WwwRoot "js\plugins"
$PluginsJs = Join-Path $WwwRoot "js\plugins.js"
New-Item -ItemType Directory -Force -Path $PluginsDir | Out-Null
Copy-Item $PluginSrc (Join-Path $PluginsDir "TerminaAdminDebug.js") -Force

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$Content = [System.IO.File]::ReadAllText($PluginsJs, [System.Text.Encoding]::UTF8)
if ($Content -notmatch '"$plugins"|plugins\s*=') {
  throw "plugins.js does not appear to define `$plugins."
}

if ($Content -match '("name"\s*:\s*"TerminaAdminDebug"\s*,\s*"status"\s*:\s*)false') {
  $Updated = [regex]::Replace($Content, '("name"\s*:\s*"TerminaAdminDebug"\s*,\s*"status"\s*:\s*)false', '${1}true')
  [System.IO.File]::WriteAllText($PluginsJs, $Updated, $Utf8NoBom)
  Write-Host "      Re-enabled existing TerminaAdminDebug entry in plugins.js"
} elseif ($Content -notmatch '"name"\s*:\s*"TerminaAdminDebug"') {
  $Entry = '{"name":"TerminaAdminDebug","status":true,"description":"Dual-game touch-friendly Android Admin & Debug Suite (community mod).","parameters":{}}'
  $m = [regex]::Match($Content, '(?s)(\[\s*)(.*?)(\s*\])(\s*;?\s*)$')
  if (-not $m.Success) { throw "Could not locate `$plugins array in plugins.js" }
  $Inner = $m.Groups[2].Value.TrimEnd()
  if ($Inner.EndsWith(",")) { $Inner = $Inner.Substring(0, $Inner.Length - 1).TrimEnd() }
  $NewInner = if ($Inner.Length -gt 0) { "$Inner,`n$Entry" } else { "`n$Entry" }
  $Updated = $Content.Substring(0, $m.Index) + $m.Groups[1].Value + $NewInner + "`n" + $m.Groups[3].Value + ";`n"
  [System.IO.File]::WriteAllText($PluginsJs, $Updated, $Utf8NoBom)
  Write-Host "      Registered TerminaAdminDebug in plugins.js (UTF-8 no BOM)"
} else {
  Write-Host "      TerminaAdminDebug already enabled in plugins.js"
}

Write-Host "[4/6] Rebuilding APK..."
apktool b -o $UnsignedApk $WorkDir
Assert-LastExit "apktool b"

Write-Host "[5/6] Aligning & signing APK..."
if (Test-Path $AlignedApk) { Remove-Item $AlignedApk -Force }
zipalign -p -f 4 $UnsignedApk $AlignedApk
Assert-LastExit "zipalign"

if (-not (Test-Path $Keystore)) {
  keytool -genkey -v -keystore $Keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=TerminaMod,O=Community,C=CL"
  Assert-LastExit "keytool"
}
apksigner sign --ks $Keystore --ks-pass pass:android --key-pass pass:android --out $OutApk $AlignedApk
Assert-LastExit "apksigner"
Write-Host "[OK] Patched APK ready: $OutApk"

if ($Install) {
  Require-Tool "adb"
  Write-Host "[6/6] Installing via adb..."
  adb install -r $OutApk
  Assert-LastExit "adb install"
} else {
  Write-Host "[6/6] Install skipped. NOTE: If the existing APK uses a different signature, adb install -r will fail; back up saves first!"
}
