# Changelog

All notable changes to **Termina Mobile Admin Debug Suite** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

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
