<div align="center">

<img src="./assets/banner.svg" alt="Termina Mobile Admin Debug Suite" width="100%"/>

<br/>

[![CI](https://github.com/blackmetalhans/termina-mobile-admin-suite/actions/workflows/ci.yml/badge.svg)](https://github.com/blackmetalhans/termina-mobile-admin-suite/actions/workflows/ci.yml)
[![Idioma: ES | EN](https://img.shields.io/badge/Docs-ES%20%7C%20EN-c9a961?style=for-the-badge)](./README.md)
[![Plataforma: Android](https://img.shields.io/badge/Plataforma-Android%20(RPG%20Maker%20MV)-8b1e24?style=for-the-badge&logo=android&logoColor=white)](#instalación-y-parcheo)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-3a3347?style=for-the-badge)](./LICENSE)
[![Datamine: Contenido Cortado](https://img.shields.io/badge/Archivo-Datamine%20y%20Assets%20Inutilizados-5e2b33?style=for-the-badge)](./docs/DATAMINE.es.md)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Apoyar-ffdd00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black)](https://buymeacoffee.com/punkito)

**[🇬🇧 Read in English](./README.md)** • **🇪🇸 Español**

</div>

<img src="./assets/divider.svg" alt="" width="100%"/>

> ## ⚠️ COMPRA EL JUEGO ORIGINAL
>
> **Este repositorio NO contiene APKs, archivos del juego, sprites, audio, mapas ni datos con copyright de *Fear & Hunger 2: Termina*.**
> Solo distribuye código original de modding, documentación, arte SVG y scripts locales pensados para usarse sobre **tu propia copia comprada legalmente**.
>
> Apoya al creador independiente **Miro Haverinen (Orange)** comprando *Fear & Hunger 2: Termina* en tiendas oficiales:
> - **Steam:** https://store.steampowered.com/app/2171440/Fear__Hunger_2_Termina/
> - **itch.io:** https://mirohaver.itch.io/fear-hunger-termina

<img src="./assets/divider.svg" alt="" width="100%"/>

## Descripción

**Termina Mobile Admin Debug Suite** es un kit de herramientas comunitario pensado para complementar el port de Android **`Chokage/Fear-and-Hunger-2-Termina-Mobile`**.

Como en Android/WebView no existe una tecla `F9` física para abrir el menú de depuración de RPG Maker MV, este proyecto agrega un **panel táctil flotante y arrastrable** (`plugins/TerminaAdminDebug.js`) con botones grandes (`≥ 44px`), estética oscura gótica e inspección en vivo de todo el juego — compatible sin conflictos con `ABYSS_GrimoireMenu.js` y `TY_FnHHexenMenu.js`.

> **Nota técnica (Fix de sprites desaparecidos):** Además de esta suite, el autor parcheó su build personal de Android inyectando los scripts faltantes de la versión de PC para corregir la desaparición de sprites en WebView móvil. Este repositorio solo distribuye herramientas originales y documentación libre de copyright.

### Funcionalidades (`TerminaAdminDebug.js` v3.2.0 + `FungerMobilePerf.js` — Dual F&H1 + Termina)

| Pestaña | Qué hace |
| :--- | :--- |
| **Estado** | **Chip de Perfil y Escena** autodetectado (`Termina · MAP` / `F&H1 · BATTLE`), Curación total (incluye Hambre/Miedo/Extremidades/Infecciones en F&H1), **God Mode**, **No-Clip**, **Velocidad (`1× / 2× / 3×`)**, Guardar aquí (con aviso del tope de 15 slots en F&H1), Teleport (`CE 347`), **Hexen (`Mapa 31` y `Mapa 61` en F&H1)** + **Volver al Mapa Anterior**, **Destrabar**, **↩ Deshacer**, **Combate**, **Snapshot JSON** y Debug (`F9`). |
| **Tiles / Fix** | **Overlay Canvas 1:1** (**Modo Fluido**) + controles en vivo de **`FungerMobilePerf.js`** (cap DPR 1:1, recuperación WebGL, skip de `TerraxLighting`, toggle de shaders `FilterController` y niebla `VE_FogAndOverlay`), **Barra Rápida**, **Inspector Autorun/Paralelo**, **Borrar Evento**, **Abortar Escena**, **Reset Self-Switches** y **Common Events**. |
| **Mundo** | Aislado por juego: en **Termina**, **14 Almas de Concursantes (incl. Tanaka y Pav)** + Almas Antiguas, **Tormented One / Chambara (`SW 1151`)**, **Fix Chains of Torment (`Skill #799` + árbol Hexen completo)**, **Afinidades al tope seguro (2–3)**, **6 Skin Bibles**, **NG+ persistido en `<Global Meta>`**, **Finales A/B/C**, **8 Mapas Secretos**, **Blood Portals**. En **F&H1**, `V162..165` exactas, `Torch`/`Empty Scroll` (`CE 84/85/86`) y `Hexen #61` / `Void`. |
| **Hexen / Skills** | `+50 Soul Stones` (lookup dinámico en F&H1), salto al Hexen (Termina) y desbloqueador en vivo de skills para líder o grupo. |
| **Mapas / Eventos** | **Warp con Auto-Spawn Seguro** (ya no te mete dentro de muros en `(8,8)`), lista de eventos con **Self-Switches (`A / B / C / D`)** y buscador global. |
| **Items / Kit** | **Safe Utility Kit** adaptado al juego y buscador/spawner (`#tad-results` separado para que el teclado Android no pierda foco). |

> **Botón `EN / ES` integrado:** Cambia el idioma del panel en cualquier momento desde la cabecera; la posición del botón flotante y la barra rápida se guardan en `localStorage`.

### Capturas Reales en Vivo (Android — `moto g06`)

<p align="center">
  <img src="./docs/screenshots/01_title_fab.png" alt="Botón flotante Admin en pantalla de título" width="49%"/>
  <img src="./docs/screenshots/02_admin_panel_es.png" alt="Panel táctil Termina Admin Debug abierto en español" width="49%"/>
</p>
<p align="center">
  <img src="./docs/screenshots/03_live_overlay_triggers.png" alt="Overlay en vivo de Triggers, Eventos Ocultos y Colisiones en Android" width="99%"/>
</p>
<p align="center">
  <img src="./docs/screenshots/04_live_demo.gif" alt="Demo animada en vivo en Android — Termina Mobile Admin Debug Suite" width="85%"/>
</p>

### Buenas Prácticas para Evitar Softlocks

*Fear & Hunger 2: Termina* depende de switches estrictos de 3 días/noches, transformaciones *Moonscorched* y bucles propios sobre RPG Maker MV. Para cuidar tus partidas:
- **No te teletransportes directo a mapas de prueba/cortados** (`testmap`, `Church_level2_OLD`, `Otherside_test`) en tu partida principal — usa antes un slot duplicado.
- **Usa `Tiles / Fix` → `Limpiar Intérprete`** si una escena o evento *Autorun* te congela el movimiento tras un warp.
- **Usa `Atravesar Muros` con cuidado** en transiciones de mapa para no saltarte switches de entrada ni horarios de NPCs.
- **Respalda siempre tus saves internos de WebView** (`app_webview/Default/Local Storage/leveldb/` + `shared_prefs/`) antes de instalar un APK refirmado. En Windows PowerShell 5.1, usa siempre streaming binario `.NET` con `adb exec-out` (como hace `scripts/patch_apk.ps1 -BackupSaves`), nunca la redirección `>`, porque corrompe archivos `.tar`.

<img src="./assets/divider.svg" alt="" width="100%"/>

## Instalación y Parcheo

### Opción A — Manual (`www/js/plugins/` o `TY_ModLoader`)
1. Copia `plugins/TerminaAdminDebug.js` en `www/js/plugins/` (o `www/mods/` si usas `TY_ModLoader.js`).
2. Regístralo en `www/js/plugins.js`:
   ```json
   {"name":"TerminaAdminDebug","status":true,"description":"Touch-friendly Android Admin & Debug Suite (community mod).","parameters":{}}
   ```
3. Abre el juego y toca el botón flotante **`⚙`** arriba a la derecha.

### Opción B — Parcheador Rápido Multiplataforma (Recomendado, sin `apktool`)
Parte de tu propia copia legal del port Android (p. ej. **[releases de `Chokage/Fear-and-Hunger-2-Termina-Mobile`](https://github.com/Chokage/Fear-and-Hunger-2-Termina-Mobile/releases)**) e inyecta `TerminaAdminDebug.js` por streaming en ~2 minutos sin descomprimir 1.4 GB:

```bash
python scripts/fast_patch_apk.py /ruta/a/termina.apk /ruta/a/termina_unsigned.apk
java -jar uber-apk-signer.jar -a /ruta/a/termina_unsigned.apk
```

### Opción C — Script Automatizado Windows (`scripts/patch_apk.ps1`)
> **Requisitos:** `apktool`, `zipalign`, `apksigner`, `keytool` (JDK + Android SDK Build-Tools) y `adb` (opcional para respaldar partidas/instalar).

```powershell
# Coloca tu propia copia del APK en .\work\base.apk
.\scripts\patch_apk.ps1 -ApkPath .\work\base.apk -BackupSaves
```

> **Seguridad de partidas:** Si firmas el APK con un keystore distinto al ya instalado, Android bloqueará `adb install -r` (`INSTALL_FAILED_UPDATE_INCOMPATIBLE`). Respalda siempre tus partidas primero (`-BackupSaves` usa `adb exec-out` binario seguro en APKs debuggeables).

<img src="./assets/divider.svg" alt="" width="100%"/>

<img src="./assets/datamine-header.svg" alt="Datamine y Contenido Inutilizado" width="100%"/>

Revisa nuestra exhibición documentada de **restos reales de F&H1, mapas de prueba, ítems sin usar, skills de test y archivos de desarrollo olvidados** encontrados en la base de datos del juego — **sin redistribuir assets con copyright**.

- **[Leer el Archivo de Datamine (ES)](./docs/DATAMINE.es.md)**
- **[Read the Datamine Archive (EN)](./docs/DATAMINE.md)**
- Escanea tu propia copia localmente:
  ```bash
  python scripts/datamine_scanner.py /ruta/a/tu/base.apk -o mi_datamine.json
  ```

<img src="./assets/divider.svg" alt="" width="100%"/>

## Créditos y Agradecimientos

Gracias infinitas a los autores y a la comunidad que hicieron posible *Fear & Hunger 2: Termina* en Android y su escena de modding:

- **[Miro Haverinen (Orange)](https://mirohaver.itch.io/)** — Creador de *Fear & Hunger* y *Fear & Hunger 2: Termina*.
- **[Chokage](https://github.com/Chokage/Fear-and-Hunger-2-Termina-Mobile)** — Autor del port **Fear & Hunger 2: Termina Mobile (Android)** en el que se inspira y apoya esta suite.
- **Toby Yasha** — Autor de `TY_FnHHexenMenu.js` y `TY_ModLoader.js`.
- **Abyss** — Autor de `ABYSS_GrimoireMenu.js`.
- **[mattieFM](https://github.com/mattieFM/FearAndHungerModManager)** — Creador de *Fear & Hunger Mod Manager*.

<img src="./assets/divider.svg" alt="" width="100%"/>

## Apoya el Proyecto

<a href="https://buymeacoffee.com/punkito">
  <img src="./assets/support-banner.svg" alt="Buy Me a Coffee" width="100%"/>
</a>

- **YouTube:** [Punkito's Archive](https://www.youtube.com/@PunkitosArchive)
- **GitHub:** [@blackmetalhans](https://github.com/blackmetalhans)
- **Buy Me a Coffee:** [buymeacoffee.com/punkito](https://buymeacoffee.com/punkito)

---

<div align="center">
  <sub>Herramienta comunitaria de modding y preservación — No afiliada ni respaldada oficialmente por Miro Haverinen (Orange).</sub><br/>
  <sub><a href="https://github.com/blackmetalhans?tab=repositories" title="más reliquias en el archivo">†</a> · <a href="https://www.youtube.com/@PunkitosArchive" title="la cinta sigue girando">◫</a> · <a href="https://buymeacoffee.com/punkito" title="combustible para las builds de madrugada">☕</a></sub>
</div>

<!-- Si estás leyendo el código fuente: más herramientas y experimentos en https://github.com/blackmetalhans?tab=repositories -->
