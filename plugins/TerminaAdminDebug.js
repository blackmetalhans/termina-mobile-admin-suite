//=============================================================================
// TerminaAdminDebug.js — Community Mobile Admin & Debug Suite (v2.0.0)
// For Fear & Hunger 2: Termina (Android / RPG Maker MV)
// License: MIT (community plugin; contains zero copyrighted game assets)
// Compatible with ABYSS_GrimoireMenu.js, TY_FnHHexenMenu.js & TY_ModLoader.js
//=============================================================================
/*:
 * @plugindesc v2.0.0 Definitive touch-friendly Admin & Debug Suite for Android (Live Trigger/Tile Overlay, Trigger Fixer, EN/ES, Ending A, Hexen, Maps, Items).
 * @author Punkito (blackmetalhans) — Community Mod
 *
 * @param ButtonLabel
 * @text Floating Button Label
 * @default ⚙
 *
 * @param StartVisible
 * @text Show Button on Boot
 * @type boolean
 * @default true
 *
 * @help
 * Adds a draggable floating Admin button + optional quick overlay toggles.
 * Works 100% by touch — no F9 key required on Android.
 *
 * v2.0.0 Features:
 *  - Live Map Overlay : Draw hidden/invisible events, triggers (Autorun, Parallel, Touch, Action) & tile passability grid in real time.
 *  - Trigger Fixer    : Unstuck player, clear hung interpreter/messages, inspect Autorun/Parallel blockers, toggle Self-Switches A-D, run Common Events.
 *  - World / End A    : God Affinities (vars 261-266), Skin Bibles (sw 1421-1426), Blood Portals, Live Switch & Variable Search.
 *  - Hexen / Skills   : +50 Soul Stones, Hexen jump (Map 31), Live Skill Unlocker (all 735 skills).
 *  - Maps / Events    : Live Event list, coordinate warp, Map search & teleport (all 179 maps).
 *  - Items / Kit      : Safe Utility Kit + Live Item / Weapon / Armor Spawner.
 *  - EN / ES Toggle   : Switch UI language inside the panel anytime.
 *  - State Snapshot   : Copy/view JSON snapshot of current map, position, active key switches & party.
 */

(function () {
  "use strict";

  const PLUGIN_NAME = "TerminaAdminDebug";
  const PREFS_KEY = "termina_admin_debug_prefs_v2";
  const params = (typeof PluginManager !== "undefined" && PluginManager.parameters)
    ? PluginManager.parameters(PLUGIN_NAME)
    : {};
  const BTN_LABEL = String(params.ButtonLabel || "⚙");
  const START_VISIBLE = String(params.StartVisible || "true") !== "false";

  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") || {};
    } catch (_) {
      return {};
    }
  }
  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        lang: STATE.lang,
        fabRight: STATE.fabRight,
        fabTop: STATE.fabTop,
        showQuickBar: STATE.showQuickBar,
      }));
    } catch (_) {}
  }

  const saved = loadPrefs();
  const STATE = {
    open: false,
    lang: saved.lang === "es" ? "es" : "en",
    tab: "status",
    godMode: false,
    noClip: false,
    speedLevel: 0,
    overlayEvents: false,
    overlayPass: false,
    overlayLabels: true,
    showQuickBar: Boolean(saved.showQuickBar),
    fabRight: typeof saved.fabRight === "number" ? saved.fabRight : 12,
    fabTop: typeof saved.fabTop === "number" ? saved.fabTop : 12,
    worldMode: "sw",
    worldQuery: "",
    skillQuery: "",
    skillAllParty: false,
    mapQuery: "",
    ceQuery: "",
    itemCat: "item",
    itemQuery: "",
    toastTimer: 0,
  };

  const I18N = {
    en: {
      tabs: { status: "Status", overlay: "Overlay / Fix", world: "World / End A", hexen: "Hexen / Skills", maps: "Maps / Events", items: "Items / Kit" },
      heal: "Full Heal Party",
      winBattle: "⚔ Win Battle",
      god: "God Mode",
      noclip: "No-Clip",
      speed: "Speed",
      save: "Save Anywhere",
      ceTp: "Teleport (CE 347)",
      hexenJump: "Hexen (Map 31)",
      nativeDbg: "Native Debug (F9)",
      unstuck: "Unstuck Player",
      clearInterp: "Clear Interpreter",
      snapshot: "Copy Snapshot JSON",
      ovEvents: "Show Hidden Triggers",
      ovPass: "Show Passability Grid",
      ovLabels: "Show Event ID/Name",
      quickBar: "Floating Quick Bar",
      activeBlockers: "Active Autorun / Parallel Events",
      ceRunner: "Run Common Event",
      searchPlaceholder: "Search by name or ID...",
      noSave: "Start or load a save file to use this tab.",
    },
    es: {
      tabs: { status: "Estado", overlay: "Tiles / Fix", world: "Mundo / Fin A", hexen: "Hexen / Skills", maps: "Mapas / Eventos", items: "Items / Kit" },
      heal: "Curar Grupo",
      winBattle: "⚔ Ganar Combate",
      god: "Modo Dios",
      noclip: "Atravesar Muros",
      speed: "Velocidad",
      save: "Guardar Aquí",
      ceTp: "Teleport (CE 347)",
      hexenJump: "Hexen (Mapa 31)",
      nativeDbg: "Debug Nativo (F9)",
      unstuck: "Destrabar Jugador",
      clearInterp: "Limpiar Intérprete",
      snapshot: "Copiar Snapshot JSON",
      ovEvents: "Ver Triggers Ocultos",
      ovPass: "Ver Colisiones / Tiles",
      ovLabels: "Ver ID/Nombre Eventos",
      quickBar: "Barra Rápida Flotante",
      activeBlockers: "Eventos Autorun / Paralelos Activos",
      ceRunner: "Ejecutar Common Event",
      searchPlaceholder: "Buscar por nombre o ID...",
      noSave: "Inicia o carga una partida para usar esta pestaña.",
    },
  };

  function t(key) {
    return (I18N[STATE.lang] && I18N[STATE.lang][key]) || I18N.en[key] || key;
  }

  // Verified IDs from Fear & Hunger 2: Termina (v1.9.1)
  const GOD_AFFINITY_VARS = [
    { id: 261, label: "God of F&H" },
    { id: 262, label: "Alll-mer" },
    { id: 263, label: "Rher" },
    { id: 264, label: "Sylvian" },
    { id: 265, label: "Vinushka" },
    { id: 266, label: "Gro-goroth" },
  ];

  const SKIN_BIBLE_SWITCHES = [
    { id: 1421, label: "Gro-goroth Bible", itemId: 210 },
    { id: 1422, label: "Sylvian Bible", itemId: 317 },
    { id: 1423, label: "Alll-mer Bible", itemId: 244 },
    { id: 1424, label: "Rher Bible", itemId: 211 },
    { id: 1425, label: "Vinushka Bible", itemId: 316 },
    { id: 1426, label: "God of F&H Bible", itemId: 315 },
  ];

  const PORTAL_SWITCHES = [
    { id: 1165, label: "Train Cabin" },
    { id: 1166, label: "Old Town" },
    { id: 1168, label: "Book Store" },
    { id: 1173, label: "Church of Alll-mer" },
    { id: 1178, label: "PRHVL Bop" },
    { id: 1219, label: "Donnovan's House" },
  ];

  const UTILITY_KIT_ITEMS = [
    [7, 30], [20, 15], [40, 20], [52, 20], [58, 15], [59, 30],
    [116, 50], [135, 20], [140, 2], [204, 100], [207, 20], [290, 1], [358, 15],
  ];

  const TRIGGER_META = {
    0: { name: "ACT", color: "rgba(243, 234, 210, 0.85)", fill: "rgba(243, 234, 210, 0.16)" },
    1: { name: "P-TCH", color: "rgba(255, 210, 80, 0.95)", fill: "rgba(255, 210, 80, 0.22)" },
    2: { name: "E-TCH", color: "rgba(255, 130, 80, 0.95)", fill: "rgba(255, 130, 80, 0.22)" },
    3: { name: "AUTO", color: "rgba(255, 80, 130, 0.95)", fill: "rgba(255, 80, 130, 0.28)" },
    4: { name: "PARA", color: "rgba(90, 220, 255, 0.95)", fill: "rgba(90, 220, 255, 0.22)" },
  };

  function inGame() {
    return typeof $gameParty !== "undefined" && $gameParty &&
      typeof $gameMap !== "undefined" && $gameMap &&
      typeof $dataSystem !== "undefined" && $dataSystem &&
      typeof $gameSwitches !== "undefined" && $gameSwitches &&
      typeof $gameVariables !== "undefined" && $gameVariables;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function notify(msg) {
    const el = document.getElementById("tad-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(STATE.toastTimer);
    STATE.toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }

  function healParty() {
    if (!inGame()) return;
    $gameParty.members().forEach((actor) => {
      if (!actor) return;
      actor.recoverAll();
      actor.setHp(actor.mhp);
      actor.setMp(actor.mmp);
    });
    notify(STATE.lang === "es" ? "Grupo curado al 100%" : "Party healed (HP/MP/States)");
  }

  function applySpeedAndNoClip() {
    if (!inGame() || !$gamePlayer) return;
    $gamePlayer.setThrough(STATE.noClip);
    $gamePlayer.setMoveSpeed(STATE.speedLevel === 2 ? 6 : (STATE.speedLevel === 1 ? 5 : 4));
  }

  function findNearestPassableTile(sx, sy, maxR) {
    if (!$gameMap) return null;
    const ok = (tx, ty) => $gameMap.isValid(tx, ty) && [2, 4, 6, 8].some((d) => $gameMap.isPassable(tx, ty, d));
    if (ok(sx, sy)) return { x: sx, y: sy, moved: false };
    for (let r = 1; r <= maxR; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dy = -r; dy <= r; dy++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const tx = sx + dx;
          const ty = sy + dy;
          if (ok(tx, ty)) return { x: tx, y: ty, moved: true };
        }
      }
    }
    return null;
  }

  function unstuckPlayer() {
    if (!inGame()) return;
    try {
      if ($gameMap._interpreter) $gameMap._interpreter.clear();
      if ($gameMessage) $gameMessage.clear();
      let movedMsg = "";
      if ($gamePlayer) {
        $gamePlayer._moveRouteForcing = false;
        $gamePlayer._waitCount = 0;
        $gamePlayer._through = STATE.noClip;
        const safe = findNearestPassableTile($gamePlayer.x, $gamePlayer.y, 6);
        if (safe && safe.moved) {
          $gamePlayer.locate(safe.x, safe.y);
          movedMsg = ` → (${safe.x}, ${safe.y})`;
        } else {
          $gamePlayer.center($gamePlayer.x, $gamePlayer.y);
        }
      }
      if (SceneManager._scene && SceneManager._scene._messageWindow) {
        SceneManager._scene._messageWindow.terminateMessage();
      }
      notify((STATE.lang === "es" ? "Jugador destrabado" : "Player unstuck!") + movedMsg);
    } catch (e) {
      notify("Err: " + e.message);
    }
  }

  function buildSnapshot() {
    if (!inGame()) return "{}";
    const activeSw = [];
    for (let i = 1; i < $dataSystem.switches.length; i++) {
      if ($gameSwitches.value(i) && $dataSystem.switches[i]) {
        const name = $dataSystem.switches[i];
        if (/(logic|telectro|ending|moonscorch|rher|sylvian|gro-goroth|vinushka|alll-mer|bible|portal|day)/i.test(name)) {
          activeSw.push([i, name]);
        }
      }
    }
    const gods = {};
    GOD_AFFINITY_VARS.forEach((g) => { gods[g.label] = $gameVariables.value(g.id); });
    return JSON.stringify({
      mapId: $gameMap.mapId(),
      mapName: $dataMapInfos && $dataMapInfos[$gameMap.mapId()] ? $dataMapInfos[$gameMap.mapId()].name : "",
      pos: { x: $gamePlayer.x, y: $gamePlayer.y },
      godAffinities: gods,
      party: $gameParty.members().map((a) => ({ id: a.actorId(), name: a.name(), hp: a.hp, mhp: a.mhp, mp: a.mp, mmp: a.mmp })),
      activeKeySwitches: activeSw.slice(0, 80),
    }, null, 2);
  }

  //===========================================================================
  // Live Canvas Overlay (Hidden Triggers, Invisible Events, Passability Grid)
  //===========================================================================
  function getOverlayCanvas() {
    let cv = document.getElementById("tad-overlay");
    if (!cv) {
      cv = document.createElement("canvas");
      cv.id = "tad-overlay";
      cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99990;";
      document.body.appendChild(cv);
    }
    return cv;
  }

  function mapCoordsToViewport(sx, sy) {
    const gc = document.getElementById("GameCanvas");
    if (!gc) return null;
    const rect = gc.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const gw = Graphics.width || rect.width;
    const gh = Graphics.height || rect.height;
    return {
      x: rect.left + (sx / gw) * rect.width,
      y: rect.top + (sy / gh) * rect.height,
      tw: ($gameMap.tileWidth() / gw) * rect.width,
      th: ($gameMap.tileHeight() / gh) * rect.height,
    };
  }

  function drawLiveOverlay() {
    const cv = getOverlayCanvas();
    const active = (STATE.overlayEvents || STATE.overlayPass) && inGame() && !STATE.open;
    if (!active) {
      if (cv.width > 0) {
        const ctx0 = cv.getContext("2d");
        ctx0.clearRect(0, 0, cv.width, cv.height);
      }
      return;
    }
    if (cv.width !== window.innerWidth || cv.height !== window.innerHeight) {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
    }
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, cv.width, cv.height);

    // 1. Tile passability grid around player (radius 10x7)
    if (STATE.overlayPass && $gamePlayer) {
      const px = $gamePlayer.x;
      const py = $gamePlayer.y;
      const tw = $gameMap.tileWidth();
      const th = $gameMap.tileHeight();
      const dispX = $gameMap.displayX();
      const dispY = $gameMap.displayY();
      for (let ty = py - 7; ty <= py + 7; ty++) {
        for (let tx = px - 10; tx <= px + 10; tx++) {
          if (!$gameMap.isValid(tx, ty)) continue;
          const sx = (tx - dispX) * tw;
          const sy = (ty - dispY) * th;
          const v = mapCoordsToViewport(sx, sy);
          if (!v) continue;
          const passable = [2, 4, 6, 8].some((d) => $gameMap.isPassable(tx, ty, d));
          if (passable) {
            ctx.strokeStyle = "rgba(80, 220, 120, 0.30)";
            ctx.lineWidth = 1;
            ctx.strokeRect(v.x + 1, v.y + 1, v.tw - 2, v.th - 2);
          } else {
            ctx.fillStyle = "rgba(210, 40, 50, 0.22)";
            ctx.fillRect(v.x + 1, v.y + 1, v.tw - 2, v.th - 2);
            ctx.strokeStyle = "rgba(255, 80, 90, 0.50)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(v.x + 3, v.y + 3);
            ctx.lineTo(v.x + v.tw - 3, v.y + v.th - 3);
            ctx.moveTo(v.x + v.tw - 3, v.y + 3);
            ctx.lineTo(v.x + 3, v.y + v.th - 3);
            ctx.stroke();
          }
        }
      }
    }

    // 2. Hidden / Invisible Events & Triggers
    if (STATE.overlayEvents) {
      const events = $gameMap.events();
      ctx.font = "bold 10px monospace";
      ctx.textBaseline = "bottom";
      for (let i = 0; i < events.length; i++) {
        const ev = events[i];
        if (!ev) continue;
        const page = ev.page ? ev.page() : null;
        if (!page) continue;
        const trig = page.trigger;
        const meta = TRIGGER_META[trig] || TRIGGER_META[0];
        const v = mapCoordsToViewport(ev.screenX(), ev.screenY());
        if (!v) continue;
        const bx = v.x - v.tw / 2;
        const by = v.y - v.th;
        ctx.fillStyle = meta.fill;
        ctx.fillRect(bx, by, v.tw, v.th);
        ctx.strokeStyle = meta.color;
        ctx.lineWidth = (trig === 3 || trig === 4) ? 2.2 : 1.4;
        ctx.strokeRect(bx, by, v.tw, v.th);

        // Mark invisible / no-graphic events with a diamond
        const isHidden = !page.image || (!page.image.characterName && !page.image.tileId);
        if (isHidden) {
          ctx.beginPath();
          ctx.moveTo(v.x, by + 4);
          ctx.lineTo(bx + v.tw - 4, by + v.th / 2);
          ctx.lineTo(v.x, by + v.th - 4);
          ctx.lineTo(bx + 4, by + v.th / 2);
          ctx.closePath();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        if (STATE.overlayLabels) {
          const evData = ev.event ? ev.event() : null;
          const nm = evData && evData.name ? evData.name.slice(0, 12) : "";
          const label = `#${ev.eventId()} ${meta.name}${nm ? " " + nm : ""}`;
          const twm = ctx.measureText(label).width + 6;
          ctx.fillStyle = "rgba(10, 8, 14, 0.80)";
          ctx.fillRect(bx, by - 13, twm, 12);
          ctx.fillStyle = meta.color;
          ctx.fillText(label, bx + 3, by - 2);
        }
      }
    }
  }

  // Hook map tick for God Mode, No-Clip, Speed, and Live Overlay
  if (typeof Scene_Map !== "undefined" && Scene_Map.prototype) {
    const _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
      _Scene_Map_update.call(this);
      if (!inGame()) return;
      if (STATE.noClip && $gamePlayer && !$gamePlayer.isThrough()) {
        $gamePlayer.setThrough(true);
      }
      if (STATE.speedLevel > 0 && $gamePlayer) {
        const want = STATE.speedLevel === 2 ? 6 : 5;
        if ($gamePlayer.moveSpeed() !== want) $gamePlayer.setMoveSpeed(want);
      }
      if (STATE.godMode && Graphics.frameCount % 30 === 0) {
        $gameParty.members().forEach((actor) => {
          if (!actor) return;
          if (actor.hp < actor.mhp) actor.setHp(actor.mhp);
          if (actor.mp < actor.mmp) actor.setMp(actor.mmp);
        });
      }
      if (Graphics.frameCount % 3 === 0) drawLiveOverlay();
    };
  }

  function injectStyles() {
    if (document.getElementById("tad-styles")) return;
    const style = document.createElement("style");
    style.id = "tad-styles";
    style.textContent = `
      #tad-fab {
        position: fixed; z-index: 99998; width: 48px; height: 48px; border-radius: 50%;
        border: 1.5px solid #c9a961; background: rgba(16,12,22,0.88); color: #f3ead2;
        font-size: 22px; line-height: 46px; text-align: center;
        box-shadow: 0 4px 16px rgba(0,0,0,0.7); user-select: none; touch-action: none;
        cursor: pointer; font-family: 'Segoe UI', Roboto, Arial, sans-serif;
      }
      #tad-fab:active { transform: scale(0.93); background: rgba(139,30,36,0.92); }
      #tad-quickbar {
        position: fixed; left: 10px; bottom: 10px; z-index: 99997; display: none; gap: 6px;
        background: rgba(11,9,15,0.78); padding: 6px; border-radius: 10px;
        border: 1px solid rgba(201,169,97,0.45); touch-action: manipulation;
      }
      #tad-quickbar.show { display: flex; }
      #tad-quickbar button {
        min-height: 36px; padding: 4px 10px; border-radius: 6px;
        border: 1px solid rgba(201,169,97,0.4); background: #1d1626; color: #f3ead2;
        font-size: 12px; font-weight: 600;
      }
      #tad-quickbar button.on { background: #26422d; border-color: #6bc97d; }
      #tad-panel {
        position: fixed; inset: 8px; z-index: 99999; display: none; flex-direction: column;
        background: rgba(10,8,14,0.96); border: 1.5px solid #c9a961; border-radius: 10px;
        color: #efe7d2; font-family: 'Segoe UI', Roboto, Arial, sans-serif; font-size: 14px;
        box-shadow: 0 12px 44px rgba(0,0,0,0.9); overflow: hidden; touch-action: manipulation;
      }
      #tad-panel.open { display: flex; }
      #tad-header {
        display: flex; flex-shrink: 0; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; background: linear-gradient(90deg,#1e1118,#100c17);
        border-bottom: 1px solid rgba(201,169,97,0.4);
      }
      #tad-title { font-family: Georgia, serif; font-weight: 700; font-size: 15px; color: #f3ead2; }
      #tad-title span { color: #c9a961; font-size: 11px; font-weight: 400; margin-left: 6px; }
      .tad-hdr-btns { display: flex; gap: 6px; }
      .tad-hdr-btn {
        min-width: 40px; height: 38px; padding: 0 10px; border-radius: 6px;
        border: 1px solid rgba(201,169,97,0.5); background: #1d1626; color: #f3ead2;
        font-size: 13px; font-weight: 700; cursor: pointer;
      }
      #tad-close { border-color: #8b1e24; background: #2d1217; font-size: 17px; }
      #tad-tabs {
        display: flex; flex-shrink: 0; gap: 4px; padding: 6px 8px; background: #0c0911;
        border-bottom: 1px solid rgba(201,169,97,0.25); overflow-x: auto;
      }
      .tad-tab {
        flex: 1 0 auto; min-height: 40px; padding: 0 11px; border-radius: 6px;
        border: 1px solid rgba(201,169,97,0.22); background: #16111d; color: #c8bfa8;
        font-size: 12.5px; font-weight: 600; cursor: pointer;
      }
      .tad-tab.active { background: #3f1821; border-color: #c9a961; color: #fff6de; }
      #tad-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 12px; -webkit-overflow-scrolling: touch; }
      .tad-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)); gap: 8px; margin-bottom: 10px;
      }
      .tad-btn {
        min-height: 44px; padding: 8px 11px; border-radius: 7px;
        border: 1px solid rgba(201,169,97,0.45); background: #1d1626; color: #f3ead2;
        font-size: 13px; font-weight: 600; cursor: pointer; text-align: center;
      }
      .tad-btn:active { background: #4a1e26; }
      .tad-btn.on { background: #23422b; border-color: #6bc97d; color: #eaffef; }
      .tad-btn.warn { background: #3c171c; border-color: #d45b63; }
      .tad-btn.sm { min-height: 36px; padding: 4px 9px; font-size: 12px; }
      .tad-section {
        margin: 12px 0 6px; padding-bottom: 4px; border-bottom: 1px solid rgba(201,169,97,0.25);
        color: #c9a961; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px;
      }
      .tad-search {
        width: 100%; box-sizing: border-box; min-height: 42px; padding: 8px 12px; margin-bottom: 8px;
        border-radius: 6px; border: 1px solid rgba(201,169,97,0.45); background: #181320;
        color: #f3ead2; font-size: 14px;
      }
      .tad-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 8px 10px; margin-bottom: 6px; border-radius: 6px;
        background: rgba(28,22,36,0.92); border: 1px solid rgba(201,169,97,0.18);
      }
      .tad-row-info { flex: 1 1 auto; min-width: 0; }
      .tad-row-name { font-size: 13px; color: #f3ead2; word-break: break-word; }
      .tad-row-meta { font-size: 11px; color: #9c92a8; margin-top: 2px; }
      .tad-row-actions { display: flex; gap: 4px; flex-shrink: 0; align-items: center; flex-wrap: wrap; }
      .tad-legend { display: flex; flex-wrap: wrap; gap: 8px; font-size: 11px; color: #cfc6b2; margin-bottom: 10px; }
      .tad-dot { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 4px; vertical-align: middle; }
      #tad-toast {
        position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: 100000;
        padding: 8px 16px; border-radius: 999px; background: rgba(20,14,24,0.96);
        border: 1px solid #c9a961; color: #f3ead2; font-size: 13px; opacity: 0; pointer-events: none;
        transition: opacity 0.18s ease; font-family: 'Segoe UI', Roboto, Arial, sans-serif;
      }
      #tad-toast.show { opacity: 1; }
      .tad-note { font-size: 12px; color: #a79db5; margin: 4px 0 10px; line-height: 1.4; }
    `;
    document.head.appendChild(style);
  }

  function renderStatus(body) {
    const mapInfo = inGame() && $dataMapInfos && $dataMapInfos[$gameMap.mapId()]
      ? `${$dataMapInfos[$gameMap.mapId()].name} (ID ${$gameMap.mapId()})`
      : `Map ${inGame() ? $gameMap.mapId() : "?"}`;
    const pos = inGame() && $gamePlayer ? `${$gamePlayer.x}, ${$gamePlayer.y}` : "?, ?";

    body.innerHTML = `
      <div class="tad-note"><b>${esc(mapInfo)}</b> • Pos: <b>(${pos})</b> • <code>v2.1.0</code></div>
      <div class="tad-grid">
        <button class="tad-btn" data-act="heal">${t("heal")}</button>
        <button class="tad-btn warn" data-act="win-battle">${t("winBattle")}</button>
        <button class="tad-btn ${STATE.godMode ? "on" : ""}" data-act="god">${t("god")}: ${STATE.godMode ? "ON" : "OFF"}</button>
        <button class="tad-btn ${STATE.noClip ? "on" : ""}" data-act="noclip">${t("noclip")}: ${STATE.noClip ? "ON" : "OFF"}</button>
        <button class="tad-btn ${STATE.speedLevel > 0 ? "on" : ""}" data-act="speed">${t("speed")}: ${STATE.speedLevel + 1}×</button>
        <button class="tad-btn" data-act="save">${t("save")}</button>
        <button class="tad-btn" data-act="ce-teleport">${t("ceTp")}</button>
        <button class="tad-btn" data-act="goto-hexen">${t("hexenJump")}</button>
        <button class="tad-btn warn" data-act="unstuck">${t("unstuck")}</button>
        <button class="tad-btn" data-act="snapshot">${t("snapshot")}</button>
        <button class="tad-btn warn" data-act="native-debug">${t("nativeDbg")}</button>
      </div>
      <div class="tad-section">Party</div>
      ${inGame() ? $gameParty.members().map((a) => `
        <div class="tad-row">
          <div class="tad-row-info">
            <div class="tad-row-name">${esc(a.name())} <span class="tad-row-meta">(#${a.actorId()})</span></div>
            <div class="tad-row-meta">HP ${a.hp}/${a.mhp} • MP ${a.mp}/${a.mmp} • ATK ${a.atk} • DEF ${a.def} • AGI ${a.agi}</div>
          </div>
          <div class="tad-row-actions"><button class="tad-btn sm" data-act="heal-one" data-id="${a.actorId()}">Heal</button></div>
        </div>`).join("") : `<div class="tad-note">${t("noSave")}</div>`}
    `;
  }

  function renderOverlayTab(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const blockers = $gameMap.events().filter((ev) => {
      if (!ev || !ev.page) return false;
      const p = ev.page();
      return p && (p.trigger === 3 || p.trigger === 4);
    });
    const blockerHtml = blockers.map((ev) => {
      const p = ev.page();
      const label = p.trigger === 3 ? "AUTORUN" : "PARALLEL";
      const nm = ev.event ? ev.event().name : `EV${ev.eventId()}`;
      return `
        <div class="tad-row">
          <div class="tad-row-info">
            <div class="tad-row-name">${esc(nm)} <span class="tad-row-meta">(#${ev.eventId()} • ${label} • ${ev.x},${ev.y})</span></div>
          </div>
          <div class="tad-row-actions">
            <button class="tad-btn sm" data-act="ev-erase" data-ev="${ev.eventId()}">Erase</button>
            <button class="tad-btn sm" data-act="warp-ev" data-x="${ev.x}" data-y="${ev.y}">Go</button>
          </div>
        </div>`;
    }).join("") || `<div class="tad-note">None active on this map.</div>`;

    const q = STATE.ceQuery.trim().toLowerCase();
    const ceMatches = [];
    if (typeof $dataCommonEvents !== "undefined" && $dataCommonEvents) {
      for (let i = 1; i < $dataCommonEvents.length; i++) {
        const ce = $dataCommonEvents[i];
        if (!ce || !ce.name) continue;
        if (q && !ce.name.toLowerCase().includes(q) && String(i) !== q) continue;
        ceMatches.push(ce);
        if (ceMatches.length >= 25) break;
      }
    }
    const ceRows = ceMatches.map((ce) => `
      <div class="tad-row">
        <div class="tad-row-info"><div class="tad-row-name">${esc(ce.name)} <span class="tad-row-meta">(CE #${ce.id})</span></div></div>
        <div class="tad-row-actions"><button class="tad-btn sm" data-act="run-ce" data-id="${ce.id}">Run</button></div>
      </div>`).join("");

    body.innerHTML = `
      <div class="tad-section">Live Map Overlays (Visible when panel closes)</div>
      <div class="tad-grid">
        <button class="tad-btn ${STATE.overlayEvents ? "on" : ""}" data-act="ov-events">${t("ovEvents")}: ${STATE.overlayEvents ? "ON" : "OFF"}</button>
        <button class="tad-btn ${STATE.overlayPass ? "on" : ""}" data-act="ov-pass">${t("ovPass")}: ${STATE.overlayPass ? "ON" : "OFF"}</button>
        <button class="tad-btn ${STATE.overlayLabels ? "on" : ""}" data-act="ov-labels">${t("ovLabels")}: ${STATE.overlayLabels ? "ON" : "OFF"}</button>
        <button class="tad-btn ${STATE.showQuickBar ? "on" : ""}" data-act="quick-bar">${t("quickBar")}: ${STATE.showQuickBar ? "ON" : "OFF"}</button>
      </div>
      <div class="tad-legend">
        <span><i class="tad-dot" style="background:#f3ead2"></i>Action</span>
        <span><i class="tad-dot" style="background:#ffd250"></i>Player Touch</span>
        <span><i class="tad-dot" style="background:#ff8250"></i>Event Touch</span>
        <span><i class="tad-dot" style="background:#ff5082"></i>Autorun</span>
        <span><i class="tad-dot" style="background:#5adcff"></i>Parallel</span>
        <span><i class="tad-dot" style="background:#d22832"></i>Blocked Tile</span>
        <span><i class="tad-dot" style="border:1px solid #fff"></i>◇ = Invisible Trigger</span>
      </div>
      <div class="tad-section">Trigger & Softlock Fixer</div>
      <div class="tad-grid">
        <button class="tad-btn warn" data-act="unstuck">${t("unstuck")}</button>
        <button class="tad-btn warn" data-act="clear-interp">${t("clearInterp")}</button>
        <button class="tad-btn warn" data-act="reset-map-ss">Reset Map Self-Switches</button>
      </div>
      <div class="tad-section">${t("activeBlockers")} (${blockers.length})</div>
      ${blockerHtml}
      <div class="tad-section">${t("ceRunner")}</div>
      <input id="tad-ce-search" class="tad-search" type="text" placeholder="Search Common Event (e.g. teleport, hexen, save)..." value="${esc(STATE.ceQuery)}" />
      ${ceRows}
    `;
  }

  function renderWorld(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const godsHtml = GOD_AFFINITY_VARS.map((g) => `
      <div class="tad-row">
        <div class="tad-row-info">
          <div class="tad-row-name">${esc(g.label)}</div>
          <div class="tad-row-meta">Var #${g.id} = <b>${$gameVariables.value(g.id)}</b></div>
        </div>
        <div class="tad-row-actions">
          <button class="tad-btn sm" data-act="var-add" data-id="${g.id}" data-delta="-1">-1</button>
          <button class="tad-btn sm" data-act="var-add" data-id="${g.id}" data-delta="1">+1</button>
          <button class="tad-btn sm" data-act="var-set" data-id="${g.id}" data-val="3">Max 3</button>
        </div>
      </div>`).join("");
    const biblesHtml = SKIN_BIBLE_SWITCHES.map((b) => {
      const on = $gameSwitches.value(b.id);
      return `<button class="tad-btn sm ${on ? "on" : ""}" data-act="bible" data-id="${b.id}" data-item="${b.itemId}">${esc(b.label)}: ${on ? "ON" : "OFF"}</button>`;
    }).join("");
    const portalsHtml = PORTAL_SWITCHES.map((p) => {
      const on = $gameSwitches.value(p.id);
      return `<button class="tad-btn sm ${on ? "on" : ""}" data-act="sw-toggle" data-id="${p.id}">${esc(p.label)}: ${on ? "ON" : "OFF"}</button>`;
    }).join("");

    const q = STATE.worldQuery.trim().toLowerCase();
    const isSw = STATE.worldMode === "sw";
    const srcArr = isSw ? $dataSystem.switches : $dataSystem.variables;
    const matches = [];
    for (let i = 1; i < srcArr.length; i++) {
      const name = srcArr[i] || "";
      if (!q && !name) continue;
      if (!q && !/(logic|telectro|ending|moonscorch|rher|sylvian|gro-goroth|vinushka|alll-mer|affinity|bunker|tower|kaiser|perkele)/i.test(name)) continue;
      if (q && !name.toLowerCase().includes(q) && String(i) !== q) continue;
      matches.push({ id: i, name: name || "(unnamed)" });
      if (matches.length >= 60) break;
    }
    const rows = matches.map((m) => isSw ? `
      <div class="tad-row">
        <div class="tad-row-info"><div class="tad-row-name">${esc(m.name)}</div><div class="tad-row-meta">Switch #${m.id}</div></div>
        <div class="tad-row-actions"><button class="tad-btn sm ${$gameSwitches.value(m.id) ? "on" : ""}" data-act="sw-toggle" data-id="${m.id}">${$gameSwitches.value(m.id) ? "ON" : "OFF"}</button></div>
      </div>` : `
      <div class="tad-row">
        <div class="tad-row-info"><div class="tad-row-name">${esc(m.name)}</div><div class="tad-row-meta">Var #${m.id} = <b>${$gameVariables.value(m.id)}</b></div></div>
        <div class="tad-row-actions">
          <button class="tad-btn sm" data-act="var-add" data-id="${m.id}" data-delta="-1">-1</button>
          <button class="tad-btn sm" data-act="var-add" data-id="${m.id}" data-delta="1">+1</button>
          <button class="tad-btn sm" data-act="var-prompt" data-id="${m.id}">Set</button>
        </div>
      </div>`).join("");

    body.innerHTML = `
      <div class="tad-section">God Affinities (Hexen Circles)</div>
      ${godsHtml}
      <div class="tad-section">Skin Bibles</div>
      <div class="tad-grid">${biblesHtml}</div>
      <div class="tad-section">Blood Portal Triggers</div>
      <div class="tad-grid">${portalsHtml}</div>
      <div class="tad-section">Live Switch & Variable Inspector</div>
      <div class="tad-grid">
        <button class="tad-btn sm ${isSw ? "on" : ""}" data-act="world-mode" data-mode="sw">Switches (${$dataSystem.switches.length - 1})</button>
        <button class="tad-btn sm ${!isSw ? "on" : ""}" data-act="world-mode" data-mode="var">Variables (${$dataSystem.variables.length - 1})</button>
      </div>
      <input id="tad-world-search" class="tad-search" type="text" placeholder="${t("searchPlaceholder")}" value="${esc(STATE.worldQuery)}" />
      ${rows}
    `;
  }

  function renderHexen(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const q = STATE.skillQuery.trim().toLowerCase();
    const matches = [];
    for (let i = 1; i < $dataSkills.length; i++) {
      const sk = $dataSkills[i];
      if (!sk || !sk.name) continue;
      if (!q && !/(rher|moon|golden gate|mind read|reveal aura|gro-goroth|hurting|black orb|combustion|pyromancy|necromancy|blood golem|sylvian|healing whispers|loving whispers|pheromones|vinushka|roots|thorns|alll-mer|blood portal|longinus|inverse crown|rot|mischief|flocks)/i.test(sk.name + " " + (sk.description || ""))) continue;
      if (q && !sk.name.toLowerCase().includes(q) && !(sk.description || "").toLowerCase().includes(q) && String(i) !== q) continue;
      matches.push(sk);
      if (matches.length >= 60) break;
    }
    const leader = $gameParty.leader();
    const rows = matches.map((sk) => `
      <div class="tad-row">
        <div class="tad-row-info">
          <div class="tad-row-name">${esc(sk.name)} <span class="tad-row-meta">(#${sk.id} • MP ${sk.mpCost || 0})</span></div>
          <div class="tad-row-meta">${esc((sk.description || "").replace(/\n/g, " ").slice(0, 110))}</div>
        </div>
        <div class="tad-row-actions">
          <button class="tad-btn sm ${leader && leader.hasSkill(sk.id) ? "on" : ""}" data-act="learn-skill" data-id="${sk.id}">${leader && leader.hasSkill(sk.id) ? "Known" : "Learn"}</button>
        </div>
      </div>`).join("");

    body.innerHTML = `
      <div class="tad-grid">
        <button class="tad-btn" data-act="add-item" data-id="116" data-qty="50">+50 Soul Stones</button>
        <button class="tad-btn" data-act="goto-hexen">${t("hexenJump")}</button>
        <button class="tad-btn ${STATE.skillAllParty ? "on" : ""}" data-act="skill-party">Target: ${STATE.skillAllParty ? "All Party" : "Leader"}</button>
      </div>
      <input id="tad-skill-search" class="tad-search" type="text" placeholder="rher, golden gate, mind read, test..." value="${esc(STATE.skillQuery)}" />
      ${rows}
    `;
  }

  function renderMaps(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const events = $gameMap.events().filter(Boolean).slice(0, 50);
    const evRows = events.map((ev) => {
      const data = ev.event ? ev.event() : null;
      const name = data ? data.name : `EV${ev.eventId()}`;
      const ss = ["A", "B", "C", "D"].map((ch) => {
        const on = $gameSelfSwitches.value([$gameMap.mapId(), ev.eventId(), ch]);
        return `<button class="tad-btn sm ${on ? "on" : ""}" data-act="self-sw" data-ev="${ev.eventId()}" data-ch="${ch}">${ch}</button>`;
      }).join("");
      return `
        <div class="tad-row">
          <div class="tad-row-info"><div class="tad-row-name">${esc(name)} <span class="tad-row-meta">(#${ev.eventId()} • ${ev.x},${ev.y})</span></div></div>
          <div class="tad-row-actions">${ss}<button class="tad-btn sm" data-act="warp-ev" data-x="${ev.x}" data-y="${ev.y}">Go</button></div>
        </div>`;
    }).join("");

    const q = STATE.mapQuery.trim().toLowerCase();
    const mapMatches = [];
    for (let i = 1; i < $dataMapInfos.length; i++) {
      const m = $dataMapInfos[i];
      if (!m) continue;
      if (q && !(m.name || "").toLowerCase().includes(q) && String(i) !== q) continue;
      mapMatches.push(m);
      if (mapMatches.length >= 40) break;
    }
    body.innerHTML = `
      <div class="tad-section">Warp to Any Map</div>
      <input id="tad-map-search" class="tad-search" type="text" placeholder="hexen, bunker, tower, test, lake..." value="${esc(STATE.mapQuery)}" />
      ${mapMatches.map((m) => `
        <div class="tad-row">
          <div class="tad-row-info"><div class="tad-row-name">${esc(m.name || "(unnamed)")} <span class="tad-row-meta">(ID #${m.id})</span></div></div>
          <div class="tad-row-actions"><button class="tad-btn sm" data-act="goto-map" data-id="${m.id}">Warp</button></div>
        </div>`).join("")}
      <div class="tad-section">Current Map Events (${events.length})</div>
      ${evRows || `<div class="tad-note">No events.</div>`}
    `;
  }

  function renderItems(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const cat = STATE.itemCat;
    const db = cat === "weapon" ? $dataWeapons : (cat === "armor" ? $dataArmors : $dataItems);
    const q = STATE.itemQuery.trim().toLowerCase();
    const matches = [];
    for (let i = 1; i < db.length; i++) {
      const e = db[i];
      if (!e || !e.name) continue;
      if (q && !e.name.toLowerCase().includes(q) && String(i) !== q) continue;
      matches.push(e);
      if (matches.length >= 60) break;
    }
    body.innerHTML = `
      <div class="tad-grid">
        <button class="tad-btn" data-act="kit">Safe Utility Kit</button>
        <button class="tad-btn sm ${cat === "item" ? "on" : ""}" data-act="item-cat" data-cat="item">Items</button>
        <button class="tad-btn sm ${cat === "weapon" ? "on" : ""}" data-act="item-cat" data-cat="weapon">Weapons</button>
        <button class="tad-btn sm ${cat === "armor" ? "on" : ""}" data-act="item-cat" data-cat="armor">Armors</button>
      </div>
      <input id="tad-item-search" class="tad-search" type="text" placeholder="soul stone, meat grinder, UNUSED..." value="${esc(STATE.itemQuery)}" />
      ${matches.map((e) => `
        <div class="tad-row">
          <div class="tad-row-info"><div class="tad-row-name">${esc(e.name)} <span class="tad-row-meta">(#${e.id})</span></div></div>
          <div class="tad-row-actions">
            <button class="tad-btn sm" data-act="spawn" data-cat="${cat}" data-id="${e.id}" data-qty="1">+1</button>
            <button class="tad-btn sm" data-act="spawn" data-cat="${cat}" data-id="${e.id}" data-qty="10">+10</button>
          </div>
        </div>`).join("")}
    `;
  }

  function syncQuickBar() {
    const qb = document.getElementById("tad-quickbar");
    if (!qb) return;
    qb.classList.toggle("show", STATE.showQuickBar && !STATE.open);
    const b1 = qb.querySelector("[data-act='ov-events']");
    const b2 = qb.querySelector("[data-act='ov-pass']");
    if (b1) b1.classList.toggle("on", STATE.overlayEvents);
    if (b2) b2.classList.toggle("on", STATE.overlayPass);
  }

  function render() {
    const panel = document.getElementById("tad-panel");
    if (!panel) return;
    panel.classList.toggle("open", STATE.open);
    syncQuickBar();
    drawLiveOverlay();
    if (!STATE.open) return;

    const langBtn = document.getElementById("tad-lang");
    if (langBtn) langBtn.textContent = STATE.lang.toUpperCase();

    panel.querySelectorAll(".tad-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === STATE.tab);
      btn.textContent = t("tabs")[btn.dataset.tab] || btn.dataset.tab;
    });

    const body = document.getElementById("tad-body");
    if (STATE.tab === "status") renderStatus(body);
    else if (STATE.tab === "overlay") renderOverlayTab(body);
    else if (STATE.tab === "world") renderWorld(body);
    else if (STATE.tab === "hexen") renderHexen(body);
    else if (STATE.tab === "maps") renderMaps(body);
    else if (STATE.tab === "items") renderItems(body);

    const bindInput = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        STATE[key] = el.value;
        const pos = el.selectionStart;
        render();
        const next = document.getElementById(id);
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch (_) {}
        }
      });
    };
    bindInput("tad-world-search", "worldQuery");
    bindInput("tad-skill-search", "skillQuery");
    bindInput("tad-map-search", "mapQuery");
    bindInput("tad-item-search", "itemQuery");
    bindInput("tad-ce-search", "ceQuery");
  }

  function handleAction(btn) {
    const act = btn.dataset.act;
    if (!act) return;
    try {
      if (act === "heal") { healParty(); render(); }
      else if (act === "heal-one") {
        const a = $gameActors.actor(Number(btn.dataset.id));
        if (a) { a.recoverAll(); notify(`Healed ${a.name()}`); }
        render();
      }
      else if (act === "god") { STATE.godMode = !STATE.godMode; if (STATE.godMode) healParty(); notify(`God Mode ${STATE.godMode ? "ON" : "OFF"}`); render(); }
      else if (act === "noclip") { STATE.noClip = !STATE.noClip; applySpeedAndNoClip(); notify(`No-Clip ${STATE.noClip ? "ON" : "OFF"}`); render(); }
      else if (act === "speed") { STATE.speedLevel = (STATE.speedLevel + 1) % 3; applySpeedAndNoClip(); notify(`Speed ${STATE.speedLevel + 1}x`); render(); }
      else if (act === "save") { STATE.open = false; render(); SceneManager.push(Scene_Save); }
      else if (act === "ce-teleport") { STATE.open = false; render(); if (inGame() && $gameTemp) $gameTemp.reserveCommonEvent(347); }
      else if (act === "goto-hexen") { STATE.open = false; render(); if (inGame() && $gamePlayer) $gamePlayer.reserveTransfer(31, 8, 8, 2, 0); }
      else if (act === "native-debug") { STATE.open = false; render(); if (typeof Scene_Debug !== "undefined") SceneManager.push(Scene_Debug); }
      else if (act === "unstuck") { unstuckPlayer(); render(); }
      else if (act === "clear-interp") { if (inGame() && $gameMap._interpreter) $gameMap._interpreter.clear(); notify("Interpreter cleared"); render(); }
      else if (act === "reset-map-ss") {
        if (inGame()) {
          const mid = $gameMap.mapId();
          $gameMap.events().forEach((ev) => {
            if (!ev) return;
            ["A", "B", "C", "D"].forEach((ch) => $gameSelfSwitches.setValue([mid, ev.eventId(), ch], false));
          });
          notify("Map self-switches reset!");
        }
        render();
      }
      else if (act === "ev-erase") {
        const ev = $gameMap.event(Number(btn.dataset.ev));
        if (ev) { ev.erase(); notify(`Erased EV #${btn.dataset.ev}`); }
        render();
      }
      else if (act === "run-ce") {
        STATE.open = false; render();
        if (inGame() && $gameTemp) $gameTemp.reserveCommonEvent(Number(btn.dataset.id));
        notify(`Queued CE #${btn.dataset.id}`);
      }
      else if (act === "win-battle") {
        if (inGame() && typeof $gameParty.inBattle === "function" && $gameParty.inBattle() && typeof $gameTroop !== "undefined" && $gameTroop) {
          const alive = $gameTroop.aliveMembers();
          alive.forEach((enemy) => { if (enemy && enemy.die) { enemy.setHp(0); enemy.die(); enemy.refresh(); } });
          if (typeof BattleManager !== "undefined" && BattleManager.checkBattleEnd) BattleManager.checkBattleEnd();
          STATE.open = false; render();
          notify(STATE.lang === "es" ? `Combate ganado (${alive.length})` : `Defeated ${alive.length} enemy(ies)`);
        } else {
          notify(STATE.lang === "es" ? "Solo funciona en combate" : "Enter a battle first");
        }
      }
      else if (act === "snapshot") {
        const snap = buildSnapshot();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(snap).then(() => notify("Snapshot JSON copied!")).catch(() => window.prompt("Copy JSON:", snap));
        } else {
          window.prompt("Copy JSON:", snap);
        }
      }
      else if (act === "ov-events") { STATE.overlayEvents = !STATE.overlayEvents; notify(`Triggers overlay ${STATE.overlayEvents ? "ON" : "OFF"}`); render(); }
      else if (act === "ov-pass") { STATE.overlayPass = !STATE.overlayPass; notify(`Passability grid ${STATE.overlayPass ? "ON" : "OFF"}`); render(); }
      else if (act === "ov-labels") { STATE.overlayLabels = !STATE.overlayLabels; render(); }
      else if (act === "quick-bar") { STATE.showQuickBar = !STATE.showQuickBar; savePrefs(); render(); }
      else if (act === "world-mode") { STATE.worldMode = btn.dataset.mode; render(); }
      else if (act === "sw-toggle") {
        const id = Number(btn.dataset.id);
        $gameSwitches.setValue(id, !$gameSwitches.value(id));
        notify(`Switch #${id} -> ${$gameSwitches.value(id) ? "ON" : "OFF"}`);
        render();
      }
      else if (act === "bible") {
        const id = Number(btn.dataset.id);
        const itemId = Number(btn.dataset.item);
        const next = !$gameSwitches.value(id);
        $gameSwitches.setValue(id, next);
        if (next && itemId && $dataItems[itemId] && !$gameParty.hasItem($dataItems[itemId])) $gameParty.gainItem($dataItems[itemId], 1);
        render();
      }
      else if (act === "var-add") {
        const id = Number(btn.dataset.id);
        $gameVariables.setValue(id, $gameVariables.value(id) + Number(btn.dataset.delta));
        render();
      }
      else if (act === "var-set") {
        const id = Number(btn.dataset.id);
        $gameVariables.setValue(id, Number(btn.dataset.val));
        render();
      }
      else if (act === "var-prompt") {
        const id = Number(btn.dataset.id);
        const raw = window.prompt(`Var #${id} (${$dataSystem.variables[id] || ""}):`, String($gameVariables.value(id)));
        if (raw !== null && raw.trim() !== "" && !Number.isNaN(Number(raw))) $gameVariables.setValue(id, Number(raw));
        render();
      }
      else if (act === "skill-party") { STATE.skillAllParty = !STATE.skillAllParty; render(); }
      else if (act === "learn-skill") {
        const id = Number(btn.dataset.id);
        const sk = $dataSkills[id];
        if (sk) {
          (STATE.skillAllParty ? $gameParty.members() : [$gameParty.leader()]).forEach((a) => { if (a) a.learnSkill(id); });
          notify(`Learned: ${sk.name}`);
        }
        render();
      }
      else if (act === "self-sw") {
        const key = [$gameMap.mapId(), Number(btn.dataset.ev), btn.dataset.ch];
        $gameSelfSwitches.setValue(key, !$gameSelfSwitches.value(key));
        render();
      }
      else if (act === "warp-ev") {
        STATE.open = false; render();
        $gamePlayer.reserveTransfer($gameMap.mapId(), Number(btn.dataset.x), Number(btn.dataset.y), $gamePlayer.direction(), 0);
      }
      else if (act === "goto-map") {
        STATE.open = false; render();
        $gamePlayer.reserveTransfer(Number(btn.dataset.id), 8, 8, 2, 0);
      }
      else if (act === "item-cat") { STATE.itemCat = btn.dataset.cat; render(); }
      else if (act === "add-item") {
        const item = $dataItems[Number(btn.dataset.id)];
        if (item) { $gameParty.gainItem(item, Number(btn.dataset.qty || 1)); notify(`+${btn.dataset.qty || 1} ${item.name}`); }
        render();
      }
      else if (act === "spawn") {
        const db = btn.dataset.cat === "weapon" ? $dataWeapons : (btn.dataset.cat === "armor" ? $dataArmors : $dataItems);
        const entry = db[Number(btn.dataset.id)];
        if (entry) { $gameParty.gainItem(entry, Number(btn.dataset.qty || 1)); notify(`+${btn.dataset.qty || 1} ${entry.name}`); }
        render();
      }
      else if (act === "kit") {
        UTILITY_KIT_ITEMS.forEach(([id, qty]) => { if ($dataItems[id]) $gameParty.gainItem($dataItems[id], qty); });
        notify("Safe Utility Kit added!");
        render();
      }
    } catch (err) {
      notify("Err: " + (err && err.message ? err.message : err));
    }
  }

  function mountUI() {
    if (document.getElementById("tad-fab")) return;
    injectStyles();

    const fab = document.createElement("div");
    fab.id = "tad-fab";
    fab.textContent = BTN_LABEL;
    fab.style.right = STATE.fabRight + "px";
    fab.style.top = STATE.fabTop + "px";
    if (!START_VISIBLE) fab.style.display = "none";

    let dragStart = null;
    let moved = false;
    let lastToggleAt = 0;

    function togglePanelOnce() {
      const now = Date.now();
      if (now - lastToggleAt < 280) return;
      lastToggleAt = now;
      STATE.open = !STATE.open;
      render();
    }

    function beginDrag(cx, cy) {
      dragStart = { x: cx, y: cy, r: parseFloat(fab.style.right) || 12, t: parseFloat(fab.style.top) || 12 };
      moved = false;
    }

    function moveDrag(cx, cy) {
      if (!dragStart) return;
      const dx = cx - dragStart.x;
      const dy = cy - dragStart.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
      if (moved) {
        STATE.fabRight = Math.max(4, Math.min(window.innerWidth - 52, dragStart.r - dx));
        STATE.fabTop = Math.max(4, Math.min(window.innerHeight - 52, dragStart.t + dy));
        fab.style.right = STATE.fabRight + "px";
        fab.style.top = STATE.fabTop + "px";
      }
    }

    function endDrag() {
      if (dragStart && !moved) togglePanelOnce();
      else if (moved) savePrefs();
      dragStart = null;
    }

    fab.style.touchAction = "none";
    fab.style.zIndex = "2147483647";
    fab.style.pointerEvents = "auto";

    fab.addEventListener("pointerdown", (e) => { e.stopPropagation(); beginDrag(e.clientX, e.clientY); });
    fab.addEventListener("pointermove", (e) => { if (dragStart) { e.stopPropagation(); moveDrag(e.clientX, e.clientY); } });
    fab.addEventListener("pointerup", (e) => { e.stopPropagation(); endDrag(); });
    fab.addEventListener("touchstart", (e) => {
      e.stopPropagation();
      const t = e.touches && e.touches[0];
      if (t) beginDrag(t.clientX, t.clientY);
    }, { passive: true });
    fab.addEventListener("touchmove", (e) => {
      if (!dragStart) return;
      e.stopPropagation();
      const t = e.touches && e.touches[0];
      if (t) moveDrag(t.clientX, t.clientY);
    }, { passive: true });
    fab.addEventListener("touchend", (e) => { e.stopPropagation(); endDrag(); }, { passive: true });
    fab.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); togglePanelOnce(); });

    const quickBar = document.createElement("div");
    quickBar.id = "tad-quickbar";
    quickBar.innerHTML = `
      <button type="button" data-act="ov-events">Triggers</button>
      <button type="button" data-act="ov-pass">Tiles</button>
      <button type="button" data-act="unstuck">Unstuck</button>
    `;
    ["touchstart", "touchmove", "touchend", "mousedown", "mouseup", "pointerdown", "click"].forEach((ev) => {
      quickBar.addEventListener(ev, (e) => e.stopPropagation());
    });
    quickBar.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-act]");
      if (btn) handleAction(btn);
    });

    const panel = document.createElement("div");
    panel.id = "tad-panel";
    panel.innerHTML = `
      <div id="tad-header">
        <div id="tad-title">Termina Admin Debug <span>v2.1</span></div>
        <div class="tad-hdr-btns">
          <button id="tad-lang" class="tad-hdr-btn" type="button">EN</button>
          <button id="tad-close" class="tad-hdr-btn" type="button">✕</button>
        </div>
      </div>
      <div id="tad-tabs">
        <button class="tad-tab" data-tab="status">Status</button>
        <button class="tad-tab" data-tab="overlay">Overlay / Fix</button>
        <button class="tad-tab" data-tab="world">World / End A</button>
        <button class="tad-tab" data-tab="hexen">Hexen / Skills</button>
        <button class="tad-tab" data-tab="maps">Maps / Events</button>
        <button class="tad-tab" data-tab="items">Items / Kit</button>
      </div>
      <div id="tad-body"></div>
    `;
    ["touchstart", "touchmove", "touchend", "mousedown", "mouseup", "pointerdown", "click"].forEach((ev) => {
      panel.addEventListener(ev, (e) => e.stopPropagation());
    });
    panel.querySelector("#tad-close").addEventListener("click", () => { STATE.open = false; render(); });
    panel.querySelector("#tad-lang").addEventListener("click", () => {
      STATE.lang = STATE.lang === "en" ? "es" : "en";
      savePrefs();
      render();
    });
    panel.querySelectorAll(".tad-tab").forEach((tab) => {
      tab.addEventListener("click", () => { STATE.tab = tab.dataset.tab; render(); });
    });
    panel.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-act]");
      if (btn) handleAction(btn);
    });

    const toast = document.createElement("div");
    toast.id = "tad-toast";

    document.body.appendChild(fab);
    document.body.appendChild(quickBar);
    document.body.appendChild(panel);
    document.body.appendChild(toast);
    syncQuickBar();
  }

  window.TerminaAdmin = {
    open() { STATE.open = true; render(); },
    close() { STATE.open = false; render(); },
    toggle() { STATE.open = !STATE.open; render(); },
    showButton(v) { const fab = document.getElementById("tad-fab"); if (fab) fab.style.display = v ? "" : "none"; },
    toggleTriggersOverlay() { STATE.overlayEvents = !STATE.overlayEvents; syncQuickBar(); drawLiveOverlay(); },
    togglePassabilityOverlay() { STATE.overlayPass = !STATE.overlayPass; syncQuickBar(); drawLiveOverlay(); },
    unstuck: unstuckPlayer,
    snapshot: buildSnapshot,
  };

  if (document.body) mountUI();
  else window.addEventListener("DOMContentLoaded", mountUI);
})();
