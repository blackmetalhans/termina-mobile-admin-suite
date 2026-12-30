# Changelog

All notable changes to **Termina Mobile Admin Debug Suite** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [3.2.0] - 2026-12-29

### Added
- **Thin Mobile Performance Shield (`plugins/FungerMobilePerf.js` v1.0.0)** + `--with-perf` flag in `scripts/fast_patch_apk.py`:
  - Locks `PIXI.settings.RESOLUTION = 1` & renderer resolution on high-DPR mobile WebViews.
  - Binds `webglcontextlost` / `webglcontextrestored` recovery hooks cleanly.
  - Frame-gates `TerraxLighting.js` `Lightmask.prototype.update` (`1..6` frames, default `2` = 30 Hz) and suppresses duplicate same-frame mask rebuilds.
  - Live toggles in `Overlay / Fix` tab for shaders (`FilterController.js`), fog overlays (`VE_FogAndOverlay.js`), lighting skip interval, and 1:1 DPR cap.
- **Full F&H1 Android Support (`plugins/TerminaAdminDebug.js` v3.2.0)**:
  - Unlocks `Map #61 ('Hexen')` jump with safe spawn `(8, 7)` + **`Return Bookmark`** button and `clearScreenTintsAndFogs()` on map warp.
  - Exact verified god affinity IDs (`V162..V165`: Gro-goroth, Sylvian, Alll-mer, Depths).
  - Expanded F&H1 `Full Heal` to reset `V27 HUNGER`, `V106 TempHUNGER`, `V138..150`, `V230..250`, `V399 fear_mind`, Hunger/Fear states (`39..48`), Panophobia (`67`), and limb/bleed/infection states (`3,4,5,14,19,31,55,56`).
  - Quick items (`Empty scroll #88`, `Quill #87`, `Enlightenment #40`, `Soul stone #115`, `Lucky coin #201`, `Torch #5` + `V398 TORCH_TIMER`) and Common Events (`CE 84/85/86`).
  - Structural F&H1 profile fallback (`$dataMapInfos[61]` / `$dataSystem.variables[162]`) when ports rename `gameTitle`.
- **Termina Missing Souls, Chambara / Tormented One & `<Global Meta>` Fixes**:
  - Updated `✦ All Contestant Souls` to cover all **14** contestants (`493..500`, `734..739` — adding **Tanaka #738** and **Pav #739**) plus ancient/Tormented souls (`1064, 1147, 1151, 1181..1184`) and soul items (`126..130`).
  - Added one-tap **`🔥 Tormented One / Chambara (#1151)`** and **`⛓ Fix Chains of Torment (#799)`** unlocking the full Chambara Hexen branch (`SW 1064/1147/1151/1183/1977/2023/2024/2025/2026` + `Skill #799`).
  - Persisted `✦ Unlock NG+ Global Meta` directly through `Olivia_MetaControls` (`processMetaChange`, `ConfigManager.loadMetaSwitchesVariables(0)`, `ConfigManager.save()`).

## [3.1.0] - 2026-12-29

### Added
- **1-Tap NG+ & Ending Cutscenes (Termina World Tab)**:
  - `✦ Unlock NG+ Endings (A/B/C)` (`<Global Meta>` switches `1428`–`1440`, with Undo).
  - `🎬 Ending A (Logic — V1814)`, `🎬 Ending B (Rher — V1388)`, `🎬 Ending C (Sulfur — V1389)` one-tap cutscene launchers into `Map 154`.
- **`✕` Clear Button** next to every search box for instant touch clearing.

### Fixed
- **Android Backspace Stolen by RPG Maker MV**: added `stopPropagation()` on `keydown`/`keyup`/`keypress` inside `#tad-panel` and search inputs so `Input._onKeyDown` no longer blocks Backspace.
- **Tile/Trigger Overlay Alignment on Mobile WebView**: restored exact 1:1 CSS viewport canvas sizing (`cv.width = window.innerWidth`, `setTransform(1,0,0,1,0,0)`) so passability tiles and trigger boxes align pixel-perfect on high-DPI Android screens.

## [3.0.0] - 2026-12-29

### Added
- **Dual-Game Auto-Detection (`termina` / `fh1` / `generic`)**: inspects `$dataSystem.gameTitle`, switch counts, and map layouts so Termina-specific switches/variables/maps are **never** applied to *Fear & Hunger 1* or other RPG Maker MV titles.
- **Dynamic F&H1 Lookup**: resolves F&H1 items and God affinity variables at runtime via regex (zero guessed numeric IDs) and displays a port-quirk warning about Chokage's ~15-save-slot cap.
- **Safe Auto-Spawn Warp Engine**: replaces hardcoded `(8, 8)` transfers with `Scene_Map.onMapLoaded` clamping and spiral passability search (`tilePassCount >= 2`).
- **In-Memory Undo Snapshot Stack (`↩ Undo`)**: reverts bulk actions (`all-souls`, `max-gods`, `all-bibles`, `reset-map-ss`, `kit`, `unstuck`).
- **Scene-Aware Controls & Battle Tools**: live profile/scene badge (`Termina · MAP` / `F&H1 · BATTLE`), disables map-only buttons outside `Scene_Map`, adds scripted-boss confirmation on `Win Battle`, **Flee / Abort Battle**, and enemy HP/MP telemetry.
- **Automated Test Suite (`tests/`)**: mocked RPG Maker MV smoke test (`tests/smoke_plugin.js`) covering Termina/F&H1/Generic + Python `unittest` suite (`tests/test_scripts.py`) wired into GitHub Actions CI.

### Fixed
- **Overlay Canvas Frozen on Battle/Menu/Title/GameOver**: now auto-clears whenever leaving `Scene_Map` and renders DPR-aware aligned to `#GameCanvas`.
- **Android WebView Triple-Binding**: single Pointer Events pipeline with `setPointerCapture` + `pointercancel` and viewport clamping on orientation change/resize.
- **Search Keyboard Dismissal on Android**: separated `<input>` from `#tad-results` (80ms debounce) so IME focus stays locked while typing.
- **Termina God Affinity Cap**: aligned `max-gods` preset to safe per-god caps (`Sylvian: 2`, others `3`) instead of forcing `5`.
- **`fast_patch_apk.py` & `patch_apk.ps1`**: auto-detect `assets/www/` vs `www/`, handle BOM/CRLF/empty array/trailing commas, re-enable `"status":false`, strip `META-INF` signatures safely, reject same-path input/output, and enforce `$LASTEXITCODE` + no-BOM UTF-8 in PowerShell.
- **`datamine_scanner.py`**: added `--game auto|fh1|termina`, word-bounded regexes (zero false positives on `Old Coin`, `Empty Scroll`, `Cutlass`, `Gold`, `Temple`), and safe UTF-8/JSON handling.

## [2.2.0] - 2026-12-29

### Added
- **One-Tap Highlights in World Tab:**
  - `✦ All Contestant Souls (12)` (verified switches `493`–`500`, `734`–`737`).
  - `✦ Max God Affinities (5)` (`vars 261–266`).
  - `✦ All Skin Bibles (6)` (`sw 1421–1426` + items).
  - **8 Secret / Cut Map Warps** (`Hexen Room #31`, `Sewers Backrooms #97`, `Devils Island #112`, `Pocketcat Room #150`, `Pocketcat 2 #153`, `Otherside Test #178`, `Church L2 OLD #45`, `Testmap #6`).
- **Smart `Unstuck`**: spiral passability search (`findNearestPassableTile(x, y, 6)`) moves the player off blocked `X` tiles instead of only re-centering.

### Changed
- **Smooth Mode Overlay Performance**: `drawLiveOverlay()` now skips redundant redraws using a dirty-state camera/map/player key (`_ovKey`), throttles to every 10 frames (force refresh every 60), and defaults `overlayLabels` to `false` (toggle ON anytime for screenshots).
- Bumped UI header & status badge to `v2.2.0`.

## [2.1.0] - 2026-12-29

### Added
- **Win Battle (`⚔ Win Battle / Ganar Combate`)** button to finish active encounters cleanly for testing and screenshot capture.

### Fixed
- **Android WebView Touch Handling**: added `touchstart`/`touchend` + `click` fallback with `280ms` debounce and `z-index: 2147483647`.
- **Landscape Tab Bar Collapse**: added `flex-shrink: 0` on `#tad-header`/`#tad-tabs` and `min-height: 0` on `#tad-body`.

## [2.0.0] - 2026-12-29

### Added
- **Live Canvas Overlay** (`plugins/TerminaAdminDebug.js`): real-time rendering of hidden/invisible events, trigger badges (`Action`, `Player Touch`, `Event Touch`, `Autorun`, `Parallel`), and tile passability grid directly over RPG Maker MV.
- **Trigger Fixer & Recovery**: `Unstuck Player`, `Clear Interpreter`, `Reset Map Self-Switches`, `Erase Event`, active Autorun/Parallel blocker inspector, and Common Event runner.
- **Floating Quick Bar** + `localStorage` persistence for language, button position, and quick-bar state.
- **Bilingual UI (`EN / ES`)** toggle inside the panel header.
- **State Snapshot JSON** copy/export for debugging broken triggers or softlocks.
- **Safe Debugging Guidelines** in `README.md` and `README.es.md` (3-day/Moonscorching safety + PowerShell 5.1 binary-safe `adb exec-out` backup note).
- **CI Workflow** (`.github/workflows/ci.yml`), `CONTRIBUTING.md`, and issue templates for community contributions.

### Changed
- Upgraded plugin header, modular i18n dictionary, and touch targets (`≥ 44px`).
- Added real community support link (`https://buymeacoffee.com/punkito`).

## [1.0.0] - 2026-12-29

### Added
- Initial public release of `plugins/TerminaAdminDebug.js`, `scripts/datamine_scanner.py`, and `scripts/patch_apk.ps1`.
- Bilingual documentation (`README.md`, `README.es.md`) and metadata-only Datamine Archive (`docs/DATAMINE.md`, `docs/DATAMINE.es.md`).
- Custom gothic SVG artwork (`assets/banner.svg`, `divider.svg`, `datamine-header.svg`, `support-banner.svg`).
- Prominent "Buy the Original Game" disclaimer with Steam & itch.io links and full credits to community authors.
