<div align="center">

<img src="./assets/banner.svg" alt="Termina Mobile Admin Debug Suite" width="100%"/>

<br/>

[![CI](https://github.com/blackmetalhans/termina-mobile-admin-suite/actions/workflows/ci.yml/badge.svg)](https://github.com/blackmetalhans/termina-mobile-admin-suite/actions/workflows/ci.yml)
[![Language: EN | ES](https://img.shields.io/badge/Docs-EN%20%7C%20ES-c9a961?style=for-the-badge)](./README.es.md)
[![Platform: Android](https://img.shields.io/badge/Platform-Android%20(RPG%20Maker%20MV)-8b1e24?style=for-the-badge&logo=android&logoColor=white)](#installation--patching)
[![License: MIT](https://img.shields.io/badge/License-MIT-3a3347?style=for-the-badge)](./LICENSE)
[![Datamine: Cut Content](https://img.shields.io/badge/Archive-Datamine%20%26%20Cut%20Content-5e2b33?style=for-the-badge)](./docs/DATAMINE.md)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support-ffdd00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/punkito)

**🇬🇧 English** • **[🇪🇸 Leer en Español](./README.es.md)**

</div>

<img src="./assets/divider.svg" alt="" width="100%"/>

> ## ⚠️ PLEASE BUY THE ORIGINAL GAME
>
> **This repository does NOT contain APKs, game files, copyrighted sprites, audio, maps, or data from *Fear & Hunger 2: Termina*.**
> It only distributes original modding code, documentation, SVG artwork, and local research scripts intended for use with **your own legally purchased copy** of the game.
>
> Support the solo creator **Miro Haverinen (Orange)** by purchasing *Fear & Hunger 2: Termina* officially:
> - **Steam:** https://store.steampowered.com/app/2171440/Fear__Hunger_2_Termina/
> - **itch.io:** https://mirohaver.itch.io/fear-hunger-termina

<img src="./assets/divider.svg" alt="" width="100%"/>

## Overview

**Termina Mobile Admin Debug Suite** is a clean, community-focused modding toolkit inspired by and built to complement the Android port **`Chokage/Fear-and-Hunger-2-Termina-Mobile`**.

Because mobile WebView builds lack a physical `F9` key for RPG Maker MV's debug menu, this suite adds a **draggable, touch-friendly floating Admin panel** (`plugins/TerminaAdminDebug.js`) with large tap targets (`≥ 44px`), dark gothic styling, and live inspection across the entire game state — without breaking existing menu mods like `ABYSS_GrimoireMenu.js` or `TY_FnHHexenMenu.js`.

> **Personal Build Note (Missing Sprites Fix):** Prior to building this public toolkit, the author also patched their personal Android build with missing scripts synced from the PC version to resolve sprite-disappearing bugs on mobile WebView. This repo shares only the original, copyright-free tooling and documentation.

### Features (`TerminaAdminDebug.js` v3.2.0 + `FungerMobilePerf.js` — Dual-Game F&H1 + Termina)

| Tab | Capabilities |
| :--- | :--- |
| **Status** | Auto-detected **Profile & Scene Chip** (`Termina · MAP` / `F&H1 · BATTLE`), Full Heal Party (including F&H1 Hunger/Fear/Limb/Infection reset), **God Mode**, **No-Clip**, **Speed (`1× / 2× / 3×`)**, Save Anywhere (with F&H1 15-slot cap warning), Teleport (`CE 347` on Termina), Hexen Jump (`Map 31` on Termina & `Map 61` on F&H1) + **Return Bookmark**, **Smart Unstuck**, **↩ Undo**, **Battle Tools**, **Snapshot JSON**, Native Debug (`F9`). |
| **Overlay / Fix** | **1:1 Viewport Canvas Overlay** (**Smooth Mode**) + live **`FungerMobilePerf.js`** controls (1:1 PIXI DPR cap, WebGL context-loss recovery, `TerraxLighting` frame-skip, `FilterController` shader toggle, `VE_FogAndOverlay` toggle), **Floating Quick Bar**, **Autorun/Parallel Inspector**, **Erase Event**, **Clear Interpreter**, **Reset Map Self-Switches**, and **Common Event Runner**. |
| **World** | Strictly isolated by detected game! On **Termina**: one-tap **All 14 Contestant Souls (incl. Tanaka & Pav)** + Ancient souls, **Tormented One / Chambara (`SW 1151`)**, **Fix Chains of Torment (`Skill #799` + full Hexen tree)**, **Max God Affinities (cap 2–3)**, **6 Skin Bibles**, **Global Meta NG+ persistence**, **1-Tap Ending Cutscenes (`A/B/C`)**, **8 Secret / Cut Map Warps**, **Blood Portals**. On **F&H1**: exact `V162..165` affinities, survival/torch tools, `Empty Scroll` CEs (`84/85/86`), and `Hexen #61` / `The Void #160/#185`. |
| **Hexen / Skills** | `+50 Soul Stones` (dynamic lookup on F&H1), Hexen Map `31` jump (Termina), and live skill unlocker for leader or full party. |
| **Maps / Events** | **Safe Auto-Spawn Warp** (no more hardcoded `(8,8)` wall spawns!), live current map event list with **Self-Switch toggles (`A / B / C / D`)**, and instant Warp. |
| **Items / Kit** | Profile-aware **Safe Utility Kit** + live searchable **Item / Weapon / Armor spawner** (split `#tad-results` so Android keyboard stays open!). |

> **Built-in `EN / ES` Toggle:** Switch the panel language anytime from the top header; your button position and quick-bar preference persist in `localStorage`.

### Live Screenshots (Android — `moto g06`)

<p align="center">
  <img src="./docs/screenshots/01_title_fab.png" alt="Floating Admin gear button on title screen" width="49%"/>
  <img src="./docs/screenshots/02_admin_panel_es.png" alt="Touch-friendly Admin Debug panel open in Spanish" width="49%"/>
</p>
<p align="center">
  <img src="./docs/screenshots/03_live_overlay_triggers.png" alt="Live Trigger, Hidden Event and Passability Grid Overlay on Android" width="99%"/>
</p>
<p align="center">
  <img src="./docs/screenshots/04_live_demo.gif" alt="Live Android Gameplay Demo — Termina Mobile Admin Debug Suite" width="85%"/>
</p>

### Safe Debugging Guidelines (Avoiding Softlocks)

*Fear & Hunger 2: Termina* relies on strict 3-day/night switches, Moonscorching flags, and custom RPG Maker MV loops. To keep your saves healthy:
- **Never teleport directly into cut/test maps** (`testmap`, `Church_level2_OLD`, `Otherside_test`) on your main save — duplicate a save slot first.
- **Use `Trigger Fixer` → `Clear Interpreter`** if a cutscene or Autorun event freezes your movement after warping.
- **Use `No-Clip` sparingly** around transition zones so you don't bypass map entry switches or NPC schedule triggers.
- **Back up internal WebView saves** (`app_webview/Default/Local Storage/leveldb/` + `shared_prefs/`) before replacing a signed APK. On Windows PowerShell 5.1, always stream `adb exec-out` via binary `.NET` streams (like `scripts/patch_apk.ps1 -BackupSaves`), never via `>` redirect, which corrupts `.tar` archives.

<img src="./assets/divider.svg" alt="" width="100%"/>

## Repository Structure

```text
termina-mobile-admin-suite/
├── assets/
│   ├── banner.svg               # Original gothic header artwork
│   ├── datamine-header.svg      # Datamine section SVG banner
│   ├── divider.svg              # Section divider SVG
│   └── support-banner.svg       # Support / Buy Me a Coffee SVG banner
├── docs/
│   ├── DATAMINE.md              # Documented cut/unused content archive (EN)
│   └── DATAMINE.es.md           # Documented cut/unused content archive (ES)
├── plugins/
│   └── TerminaAdminDebug.js     # Touch-friendly Android Admin/Debug plugin
├── scripts/
│   ├── datamine_scanner.py      # Local scanner for your own APK or www/ folder
│   └── patch_apk.ps1            # Automated Windows APK backup/inject/sign helper
├── LICENSE                      # MIT License (original toolkit files only)
├── README.md                    # English documentation
└── README.es.md                 # Spanish documentation
```

<img src="./assets/divider.svg" alt="" width="100%"/>

## Installation & Patching

### Option A — RPG Maker MV / `TY_ModLoader` (Manual)
1. Copy `plugins/TerminaAdminDebug.js` into your game's `www/js/plugins/` directory (or `www/mods/` if using `TY_ModLoader.js`).
2. Register it in `www/js/plugins.js`:
   ```json
   {"name":"TerminaAdminDebug","status":true,"description":"Touch-friendly Android Admin & Debug Suite (community mod).","parameters":{}}
   ```
3. Launch the game and tap the draggable **`⚙`** button in the top-right corner.

### Option B — Fast Cross-Platform Patcher (Recommended, No `apktool`)
Start from your own legal copy of the Android port (e.g. **[`Chokage/Fear-and-Hunger-2-Termina-Mobile` releases](https://github.com/Chokage/Fear-and-Hunger-2-Termina-Mobile/releases)**), then stream-inject `TerminaAdminDebug.js` in ~2 minutes without unpacking 1.4 GB:

```bash
python scripts/fast_patch_apk.py /path/to/termina.apk /path/to/termina_unsigned.apk
java -jar uber-apk-signer.jar -a /path/to/termina_unsigned.apk
```

### Option C — Windows Automated PowerShell Helper (`scripts/patch_apk.ps1`)
> **Requirements:** `apktool`, `zipalign`, `apksigner`, `keytool` (JDK + Android SDK Build-Tools), and `adb` (optional for save backup/install).

```powershell
# Place your own legally obtained APK at .\work\base.apk
.\scripts\patch_apk.ps1 -ApkPath .\work\base.apk -BackupSaves
```

> **Important save safety note:** If you sign the patched APK with a different keystore than the already-installed app, Android will reject `adb install -r` with `INSTALL_FAILED_UPDATE_INCOMPATIBLE`. Always back up saves first (the `-BackupSaves` flag uses binary-safe `adb exec-out` for debuggable builds).

<img src="./assets/divider.svg" alt="" width="100%"/>

<img src="./assets/datamine-header.svg" alt="Datamine & Cut Content" width="100%"/>

Explore our documented exhibition of **real leftovers, test maps, F&H1 remnants, unused items, prototype skills, and stray dev files** discovered inside the game's database — **zero copyrighted media redistributed**.

- **[Read the Datamine Archive (EN)](./docs/DATAMINE.md)**
- **[Leer el Archivo de Datamine (ES)](./docs/DATAMINE.es.md)**
- Run the scanner locally on your own copy:
  ```bash
  python scripts/datamine_scanner.py /path/to/your/base.apk -o my_datamine.json
  ```

<img src="./assets/divider.svg" alt="" width="100%"/>

## Credits & Acknowledgments

A huge thank-you to the creators and community contributors who made *Fear & Hunger 2: Termina* on Android and modding possible:

- **[Miro Haverinen (Orange)](https://mirohaver.itch.io/)** — Creator of *Fear & Hunger* and *Fear & Hunger 2: Termina*.
- **[Chokage](https://github.com/Chokage/Fear-and-Hunger-2-Termina-Mobile)** — Author of the **Fear & Hunger 2: Termina Mobile (Android)** port that this toolkit builds upon and complements.
- **Toby Yasha** — Author of `TY_FnHHexenMenu.js` and `TY_ModLoader.js` (clean Hexen menu and mod loading architecture).
- **Abyss** — Author of `ABYSS_GrimoireMenu.js` (in-game grimoire cheat/teleport menu).
- **[mattieFM](https://github.com/mattieFM/FearAndHungerModManager)** — Creator of the *Fear & Hunger Mod Manager* ecosystem.

<img src="./assets/divider.svg" alt="" width="100%"/>

## Support the Project

<a href="https://buymeacoffee.com/punkito">
  <img src="./assets/support-banner.svg" alt="Buy Me a Coffee" width="100%"/>
</a>

- **YouTube:** [Punkito's Archive](https://www.youtube.com/@PunkitosArchive)
- **GitHub:** [@blackmetalhans](https://github.com/blackmetalhans)
- **Buy Me a Coffee:** [buymeacoffee.com/punkito](https://buymeacoffee.com/punkito)

---

<div align="center">
  <sub>Community modding & preservation toolkit — Not affiliated with or endorsed by Miro Haverinen (Orange).</sub><br/>
  <sub><a href="https://github.com/blackmetalhans?tab=repositories" title="more relics in the archive">†</a> · <a href="https://www.youtube.com/@PunkitosArchive" title="the tape keeps rolling">◫</a> · <a href="https://buymeacoffee.com/punkito" title="fuel the midnight builds">☕</a></sub>
</div>

<!-- If you're reading the source: more tools & experiments live at https://github.com/blackmetalhans?tab=repositories -->
