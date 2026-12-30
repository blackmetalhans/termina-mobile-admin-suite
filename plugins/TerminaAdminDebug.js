//=============================================================================
// TerminaAdminDebug.js — Dual-Game Mobile Admin & Debug Suite (v3.2.0)
// For Fear & Hunger 1 & Fear & Hunger 2: Termina (Android / RPG Maker MV)
// License: MIT (community plugin; contains zero copyrighted game assets)
// Compatible with ABYSS_GrimoireMenu.js, TY_FnHHexenMenu.js, TY_ModLoader.js & FungerMobilePerf.js
//=============================================================================
/*:
 * @plugindesc v3.2.0 Dual-game touch-friendly Admin & Debug Suite for Android (F&H1 full Hexen/Survival/Scroll tools + exact V162-165, Termina NG+ Global Meta persistence + Chains/Rher fixes, Mobile Perf controls, Tint/Fog safe warp + Return Bookmark, EN/ES).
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
 * v3.0.0 Highlights:
 *  - Dual-Game Auto-Detect : Automatically selects Termina, F&H1, or Generic RMMV profile so
 *                            game-specific switch/variable IDs are NEVER applied to the wrong game.
 *  - Safe Auto-Spawn Warp  : Clamps coordinates & finds a genuinely passable tile after transfer
 *                            instead of hardcoding (8, 8).
 *  - Undo Snapshot Stack   : In-memory revert for bulk changes (souls, gods, bibles, self-switches).
 *  - Scene-Aware Controls  : Disables map-only actions in Title/Menu/Battle; adds Battle tools
 *                            (Win Battle with scripted-boss warning, Flee/Abort, Enemy HP inspect).
 *  - DPR-Aware Overlay     : Clears cleanly on Menu/Battle/Title/GameOver, Smooth Mode default,
 *                            dirty-state camera key, labels toggle ON anytime for screenshots.
 *  - Android Touch Fix     : Single Pointer Events pipeline with pointercancel + resize clamping.
 *  - Stable Search Input   : Updates only #tad-results so the Android keyboard stays focused.
 */

(function () {
  "use strict";

  const PLUGIN_NAME = "TerminaAdminDebug";
  const VERSION = "3.2.0";
  const PREFS_KEY = "termina_admin_debug_prefs_v3";
  const LEGACY_PREFS_KEY = "termina_admin_debug_prefs_v2";
  const params = (typeof PluginManager !== "undefined" && PluginManager.parameters)
    ? PluginManager.parameters(PLUGIN_NAME)
    : {};
  const BTN_LABEL = String(params.ButtonLabel || "⚙");
  const START_VISIBLE = String(params.StartVisible || "true") !== "false";

  //===========================================================================
  // Dual-Game Profiles (Strict Isolation — NEVER mix Termina & F&H1 IDs)
  //===========================================================================
  const GAME_PROFILES = {
    termina: {
      id: "termina",
      title: "Fear & Hunger 2: Termina",
      shortName: "Termina",
      hasContestantSouls: true,
      hasBloodPortals: true,
      hasHexenMap: true,
      hexenMapId: 31,
      hexenSpawn: { x: 8, y: 8 },
      teleportCommonEventId: 347,
      soulStoneItemId: 116,
      godAffinityVars: [
        { id: 261, label: "God of F&H", max: 3 },
        { id: 262, label: "Alll-mer", max: 3 },
        { id: 263, label: "Rher", max: 3 },
        { id: 264, label: "Sylvian", max: 2 },
        { id: 265, label: "Vinushka", max: 3 },
        { id: 266, label: "Gro-goroth", max: 3 },
      ],
      skinBibleSwitches: [
        { id: 1421, label: "Gro-goroth Bible", itemId: 210 },
        { id: 1422, label: "Sylvian Bible", itemId: 317 },
        { id: 1423, label: "Alll-mer Bible", itemId: 244 },
        { id: 1424, label: "Rher Bible", itemId: 211 },
        { id: 1425, label: "Vinushka Bible", itemId: 316 },
        { id: 1426, label: "God of F&H Bible", itemId: 315 },
      ],
      portalSwitches: [
        { id: 1165, label: "Train Cabin" },
        { id: 1166, label: "Old Town" },
        { id: 1168, label: "Book Store" },
        { id: 1173, label: "Church of Alll-mer" },
        { id: 1178, label: "PRHVL Bop" },
        { id: 1219, label: "Donnovan's House" },
      ],
      contestantSoulSwitches: [
        { id: 493, label: "Botanist (Olivia)" },
        { id: 494, label: "Ex-Soldier (Levi)" },
        { id: 495, label: "Occultist (Marina)" },
        { id: 496, label: "Doctor (Daan)" },
        { id: 497, label: "Mechanic (Abella)" },
        { id: 498, label: "Journalist (Karin)" },
        { id: 499, label: "Fighter (Marcoh)" },
        { id: 500, label: "Yellow Mage (O'saa)" },
        { id: 734, label: "Apprentice (Samarie)" },
        { id: 735, label: "Hunter (August)" },
        { id: 736, label: "Chef (Henryk)" },
        { id: 737, label: "Mobster (Caligura)" },
        { id: 738, label: "Salaryman (Tanaka)" },
        { id: 739, label: "Lieutenant (Pav)" },
      ],
      specialSoulSwitches: [
        { id: 1151, label: "Tormented One (Chambara)" },
        { id: 1147, label: "Tormented One Soul" },
        { id: 1064, label: "New God: Tormented One" },
        { id: 1181, label: "Domination Soul" },
        { id: 1182, label: "Endless Soul" },
        { id: 1183, label: "Tormented Soul" },
        { id: 1184, label: "Enlightened Soul" },
      ],
      secretMaps: [
        { id: 31, label: "Hexen Room", x: 8, y: 8 },
        { id: 97, label: "Sewers Backrooms" },
        { id: 112, label: "Devils Island" },
        { id: 150, label: "Pocketcat Room" },
        { id: 153, label: "Pocketcat 2" },
        { id: 178, label: "Otherside Test" },
        { id: 45, label: "Church L2 OLD" },
        { id: 6, label: "Testmap" },
      ],
      utilityKit: [
        [7, 30], [20, 15], [40, 20], [52, 20], [58, 15], [59, 30],
        [116, 50], [135, 20], [140, 2], [204, 100], [207, 20], [290, 1], [358, 15],
      ],
      storyRegex: /(logic|telectro|ending|moonscorch|rher|sylvian|gro-goroth|vinushka|alll-mer|affinity|bunker|tower|kaiser|perkele|sulfur)/i,
      portQuirksWarning: null,
    },

    fh1: {
      id: "fh1",
      title: "Fear & Hunger",
      shortName: "F&H1",
      hasContestantSouls: false,
      hasBloodPortals: false,
      hasHexenMap: true,
      hexenMapId: 61,
      hexenSpawn: { x: 8, y: 7 },
      teleportCommonEventId: null,
      soulStoneItemId: 115,
      godAffinityVars: [
        { id: 162, label: "Gro-goroth", max: 3 },
        { id: 163, label: "Sylvian", max: 3 },
        { id: 164, label: "Alll-mer", max: 2 },
        { id: 165, label: "God of the Depths", max: 2 },
      ],
      godAffinityMatchers: [
        { label: "Gro-goroth", pattern: /^Affinity_Gro-?goroth$/i, max: 3 },
        { label: "Sylvian", pattern: /^Affinity_Sylvian$/i, max: 3 },
        { label: "Alll-mer", pattern: /^Affinity_Alll?-?mer$/i, max: 2 },
        { label: "God of the Depths", pattern: /^Affinity_depths$/i, max: 2 },
      ],
      skinBibleSwitches: [],
      portalSwitches: [],
      contestantSoulSwitches: [],
      secretMaps: [
        { id: 61, label: "Hexen Room", x: 8, y: 7 },
        { id: 131, label: "Cut NPC Map (Person)" },
        { id: 160, label: "The Void" },
        { id: 185, label: "The Void 2" },
      ],
      utilityKit: [
        [40, 10],  // Book of enlightenment
        [88, 5],   // Empty scroll
        [87, 3],   // Quill
        [115, 20], // Soul stone
        [201, 20], // Lucky coin
        [5, 15],   // Torch
      ],
      utilityKitMatchers: [
        { pattern: /^book of enlightenment$/i, qty: 10 },
        { pattern: /^empty scroll$/i, qty: 5 },
        { pattern: /^quill$/i, qty: 3 },
        { pattern: /^soul stone$/i, qty: 20 },
        { pattern: /^blue vial$/i, qty: 20 },
        { pattern: /^lucky coin$/i, qty: 20 },
        { pattern: /^torch$/i, qty: 15 },
      ],
      quickItems: [
        { id: 88, label: "Empty Scroll", qty: 5 },
        { id: 87, label: "Quill", qty: 3 },
        { id: 40, label: "Enlightenment", qty: 5 },
        { id: 115, label: "Soul Stone", qty: 10 },
        { id: 201, label: "Lucky Coin", qty: 10 },
        { id: 5, label: "Torch", qty: 10 },
      ],
      quickCes: [
        { id: 84, label: "Empty Scroll (Prompt)" },
        { id: 85, label: "Empty Scroll GIVE" },
        { id: 86, label: "Empty Scroll TEACH" },
      ],
      storyRegex: /(mahabre|ma'habre|legarde|le'garde|nas'hrah|d'arce|enki|cahara|ragnvaldr|depths|gro-goroth|sylvian|alll-mer|ending|affinity|hexen|crow|void|pocketcat|hunger|torch|fear_mind)/i,
      portQuirksWarning: {
        en: "F&H1 Android port note: avoid saving past slot 15 (save cap bug). F&H1 Hexen (Map 61) has no built-in exit trigger — use 'Return Bookmark' after warping.",
        es: "Nota port F&H1 Android: evita guardar sobre el slot 15 (bug de límite). El Hexen de F&H1 (Mapa 61) no tiene salida propia — usa 'Volver al Mapa Anterior' al terminar.",
      },
    },

    generic: {
      id: "generic",
      title: "RPG Maker MV Game",
      shortName: "RMMV",
      hasContestantSouls: false,
      hasBloodPortals: false,
      hasHexenMap: false,
      hexenMapId: null,
      hexenSpawn: null,
      teleportCommonEventId: null,
      soulStoneItemId: null,
      godAffinityVars: [],
      skinBibleSwitches: [],
      portalSwitches: [],
      contestantSoulSwitches: [],
      secretMaps: [],
      utilityKit: [],
      storyRegex: /(ending|boss|debug|test|secret|affinity)/i,
      portQuirksWarning: null,
    },
  };

  function detectGameProfile() {
    if (typeof $dataSystem === "undefined" || !$dataSystem) return GAME_PROFILES.generic;
    const title = String($dataSystem.gameTitle || "").toLowerCase();
    const swCount = Array.isArray($dataSystem.switches) ? $dataSystem.switches.length : 0;
    const vars = Array.isArray($dataSystem.variables) ? $dataSystem.variables : [];
    const mapInfos = (typeof $dataMapInfos !== "undefined" && Array.isArray($dataMapInfos)) ? $dataMapInfos : [];
    if (/termina/.test(title)) return GAME_PROFILES.termina;
    if (/fear\s*&\s*hunger|fear\s+and\s+hunger/.test(title) && !/termina|\b2\b/.test(title)) {
      return GAME_PROFILES.fh1;
    }
    const map31 = mapInfos[31];
    if (map31 && /hexen/i.test(String(map31.name || ""))) return GAME_PROFILES.termina;
    const map61 = mapInfos[61];
    if ((map61 && /^hexen$/i.test(String(map61.name || "").trim())) || /^Affinity_Gro-?goroth$/i.test(String(vars[162] || ""))) {
      return GAME_PROFILES.fh1;
    }
    if (swCount > 3500 && mapInfos.length >= 170) return GAME_PROFILES.termina;
    return GAME_PROFILES.generic;
  }

  function findItemIdByRegex(rx) {
    if (typeof $dataItems === "undefined" || !Array.isArray($dataItems)) return null;
    for (let i = 1; i < $dataItems.length; i++) {
      const it = $dataItems[i];
      if (it && it.name && rx.test(it.name.trim())) return it.id;
    }
    return null;
  }

  function findVarIdsByRegex(rx) {
    if (typeof $dataSystem === "undefined" || !Array.isArray($dataSystem.variables)) return [];
    const out = [];
    for (let i = 1; i < $dataSystem.variables.length; i++) {
      const nm = $dataSystem.variables[i];
      if (nm && rx.test(nm)) out.push({ id: i, name: nm });
    }
    return out;
  }

  //===========================================================================
  // Safe Prefs & State
  //===========================================================================
  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY) || localStorage.getItem(LEGACY_PREFS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object" && !Array.isArray(parsed)) ? parsed : {};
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
    overlayLabels: false, // Smooth Mode default (low WebView overhead)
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
    undoStack: [],
    _ovKey: "",
    _ovCleared: true,
    _pendingSafeSpawn: null,
    _lastReturnPos: null,
    _searchTimer: 0,
  };

  const I18N = {
    en: {
      tabs: { status: "Status", overlay: "Overlay / Fix", world: "World", hexen: "Hexen / Skills", maps: "Maps / Events", items: "Items / Kit" },
      heal: "Full Heal Party",
      winBattle: "⚔ Win Battle",
      fleeBattle: "↩ Flee / Abort",
      god: "God Mode",
      noclip: "No-Clip",
      speed: "Speed",
      save: "Save Anywhere",
      ceTp: "Teleport (CE 347)",
      hexenJump: "Hexen (Map)",
      returnBookmark: "↩ Return Bookmark",
      nativeDbg: "Native Debug (F9)",
      unstuck: "Unstuck (Safe Tile)",
      clearInterp: "Abort Cutscene / Interp",
      undo: "↩ Undo",
      snapshot: "Copy Snapshot JSON",
      ovEvents: "Show Hidden Triggers",
      ovPass: "Show Passability Grid",
      ovLabels: "Show Event ID/Name",
      quickBar: "Floating Quick Bar",
      activeBlockers: "Active Autorun / Parallel Events",
      ceRunner: "Run Common Event",
      searchPlaceholder: "Search by name or ID...",
      noSave: "Start or load a save file to use this tab.",
      mapOnly: "Available on map screen only.",
      battleOnly: "Enter a battle first.",
    },
    es: {
      tabs: { status: "Estado", overlay: "Tiles / Fix", world: "Mundo", hexen: "Hexen / Skills", maps: "Mapas / Eventos", items: "Items / Kit" },
      heal: "Curar Grupo",
      winBattle: "⚔ Ganar Combate",
      fleeBattle: "↩ Huir / Abortar",
      god: "Modo Dios",
      noclip: "Atravesar Muros",
      speed: "Velocidad",
      save: "Guardar Aquí",
      ceTp: "Teleport (CE 347)",
      hexenJump: "Hexen (Mapa)",
      returnBookmark: "↩ Volver al Mapa Anterior",
      nativeDbg: "Debug Nativo (F9)",
      unstuck: "Destrabar (Tile Segura)",
      clearInterp: "Abortar Escena / Intérprete",
      undo: "↩ Deshacer",
      snapshot: "Copiar Snapshot JSON",
      ovEvents: "Ver Triggers Ocultos",
      ovPass: "Ver Colisiones / Tiles",
      ovLabels: "Ver ID/Nombre Eventos",
      quickBar: "Barra Rápida Flotante",
      activeBlockers: "Eventos Autorun / Paralelos Activos",
      ceRunner: "Ejecutar Common Event",
      searchPlaceholder: "Buscar por nombre o ID...",
      noSave: "Inicia o carga una partida para usar esta pestaña.",
      mapOnly: "Solo disponible en el mapa.",
      battleOnly: "Entra en un combate primero.",
    },
  };

  function t(key) {
    return (I18N[STATE.lang] && I18N[STATE.lang][key]) || I18N.en[key] || key;
  }

  const TRIGGER_META = {
    0: { name: "ACT", color: "rgba(243, 234, 210, 0.85)", fill: "rgba(243, 234, 210, 0.16)" },
    1: { name: "P-TCH", color: "rgba(255, 210, 80, 0.95)", fill: "rgba(255, 210, 80, 0.22)" },
    2: { name: "E-TCH", color: "rgba(255, 130, 80, 0.95)", fill: "rgba(255, 130, 80, 0.22)" },
    3: { name: "AUTO", color: "rgba(255, 80, 130, 0.95)", fill: "rgba(255, 80, 130, 0.28)" },
    4: { name: "PARA", color: "rgba(90, 220, 255, 0.95)", fill: "rgba(90, 220, 255, 0.22)" },
  };

  //===========================================================================
  // Scene & Global Safety Guards
  //===========================================================================
  function inGame() {
    return typeof $gameParty !== "undefined" && !!$gameParty &&
      typeof $gamePlayer !== "undefined" && !!$gamePlayer &&
      typeof $gameMap !== "undefined" && !!$gameMap &&
      typeof $gameActors !== "undefined" && !!$gameActors &&
      typeof $gameSwitches !== "undefined" && !!$gameSwitches &&
      typeof $gameVariables !== "undefined" && !!$gameVariables &&
      typeof $gameSelfSwitches !== "undefined" && !!$gameSelfSwitches &&
      typeof $gameTemp !== "undefined" && !!$gameTemp &&
      typeof $gameMessage !== "undefined" && !!$gameMessage &&
      typeof $dataSystem !== "undefined" && !!$dataSystem &&
      typeof $dataMapInfos !== "undefined" && Array.isArray($dataMapInfos) &&
      typeof $dataItems !== "undefined" && Array.isArray($dataItems) &&
      typeof $dataSkills !== "undefined" && Array.isArray($dataSkills) &&
      typeof SceneManager !== "undefined" && !!SceneManager;
  }

  function onMap() {
    return inGame() && typeof Scene_Map !== "undefined" && (SceneManager._scene instanceof Scene_Map);
  }

  function inBattle() {
    return inGame() &&
      typeof $gameParty.inBattle === "function" && $gameParty.inBattle() &&
      typeof Scene_Battle !== "undefined" && (SceneManager._scene instanceof Scene_Battle) &&
      typeof $gameTroop !== "undefined" && !!$gameTroop;
  }

  function getSceneLabel() {
    if (typeof SceneManager === "undefined" || !SceneManager._scene) return "BOOT";
    const s = SceneManager._scene;
    if (typeof Scene_Battle !== "undefined" && s instanceof Scene_Battle) return "BATTLE";
    if (typeof Scene_Map !== "undefined" && s instanceof Scene_Map) return "MAP";
    if (typeof Scene_Title !== "undefined" && s instanceof Scene_Title) return "TITLE";
    if (typeof Scene_Gameover !== "undefined" && s instanceof Scene_Gameover) return "GAMEOVER";
    if (typeof Scene_MenuBase !== "undefined" && s instanceof Scene_MenuBase) return "MENU";
    return "SCENE";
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
    STATE.toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function resetTransientCheats() {
    STATE.godMode = false;
    STATE.noClip = false;
    STATE.speedLevel = 0;
    STATE._pendingSafeSpawn = null;
  }

  //===========================================================================
  // In-Memory Undo Snapshot Stack
  //===========================================================================
  function pushUndo(entry) {
    STATE.undoStack.push(entry);
    if (STATE.undoStack.length > 12) STATE.undoStack.shift();
  }

  function applyUndo() {
    if (!inGame()) { notify(t("noSave")); return; }
    const last = STATE.undoStack.pop();
    if (!last) { notify(STATE.lang === "es" ? "Nada que deshacer" : "Nothing to undo"); return; }
    (last.switches || []).forEach(([id, val]) => $gameSwitches.setValue(id, val));
    (last.vars || []).forEach(([id, val]) => $gameVariables.setValue(id, val));
    (last.selfSwitches || []).forEach(([key, val]) => $gameSelfSwitches.setValue(key, val));
    (last.items || []).forEach(([item, delta]) => {
      if (item && delta !== 0) $gameParty.gainItem(item, delta);
    });
    if (last.pos && onMap()) {
      $gamePlayer.locate(last.pos.x, last.pos.y);
      $gamePlayer.center(last.pos.x, last.pos.y);
    }
    notify((STATE.lang === "es" ? "Deshecho: " : "Undone: ") + last.label);
  }

  //===========================================================================
  // Passability & Safe Spawn Helpers
  //===========================================================================
  function tilePassCount(tx, ty) {
    if (!$gameMap || !$gameMap.isValid(tx, ty)) return 0;
    let count = 0;
    const dirs = [[2, 0, 1, 8], [4, -1, 0, 6], [6, 1, 0, 4], [8, 0, -1, 2]];
    for (let i = 0; i < dirs.length; i++) {
      const [d, dx, dy, rev] = dirs[i];
      const nx = tx + dx;
      const ny = ty + dy;
      if (!$gameMap.isValid(nx, ny)) continue;
      if ($gameMap.isPassable(tx, ty, d) && $gameMap.isPassable(nx, ny, rev)) count++;
    }
    return count;
  }

  function findNearestPassableTile(sx, sy, maxR) {
    if (!$gameMap) return null;
    const w = $gameMap.width();
    const h = $gameMap.height();
    const cx = Math.max(0, Math.min(w - 1, sx));
    const cy = Math.max(0, Math.min(h - 1, sy));
    const bestOk = (tx, ty) => tilePassCount(tx, ty) >= 2;
    const anyOk = (tx, ty) => $gameMap.isValid(tx, ty) && [2, 4, 6, 8].some((d) => $gameMap.isPassable(tx, ty, d));

    if (bestOk(cx, cy)) return { x: cx, y: cy, moved: cx !== sx || cy !== sy };
    let fallback = anyOk(cx, cy) ? { x: cx, y: cy, moved: cx !== sx || cy !== sy } : null;

    const limit = Math.min(maxR, Math.max(w, h));
    for (let r = 1; r <= limit; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dy = -r; dy <= r; dy++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const tx = cx + dx;
          const ty = cy + dy;
          if (!$gameMap.isValid(tx, ty)) continue;
          if (bestOk(tx, ty)) return { x: tx, y: ty, moved: true };
          if (!fallback && anyOk(tx, ty)) fallback = { x: tx, y: ty, moved: true };
        }
      }
    }
    return fallback;
  }

  function clearScreenTintsAndFogs() {
    try {
      if (typeof $gameScreen !== "undefined" && $gameScreen) {
        if (typeof $gameScreen.startTint === "function") $gameScreen.startTint([0, 0, 0, 0], 0);
        else if (typeof $gameScreen.clearTone === "function") $gameScreen.clearTone();
        if (typeof $gameScreen.eraseFog === "function") {
          for (let i = 1; i <= 10; i++) {
            try { $gameScreen.eraseFog(i); } catch (_) {}
          }
        }
      }
      if (typeof $gameMap !== "undefined" && $gameMap && typeof $gameMap.changeBattleback === "function") {
        // Clear any leftover layer-plugin pictures/overlays gently if map switches cleanly
      }
    } catch (_) {}
  }

  function safeWarpToMap(mapId, preferredX, preferredY, skipBookmark) {
    if (!onMap()) { notify(t("mapOnly")); return; }
    if (!$dataMapInfos[mapId]) { notify(`Map #${mapId} does not exist`); return; }
    if (!skipBookmark && $gameMap.mapId() !== mapId) {
      STATE._lastReturnPos = { mapId: $gameMap.mapId(), x: $gamePlayer.x, y: $gamePlayer.y };
    }
    clearScreenTintsAndFogs();
    const hasCoords = typeof preferredX === "number" && typeof preferredY === "number";
    STATE._pendingSafeSpawn = { mapId, hasCoords, x: hasCoords ? preferredX : 0, y: hasCoords ? preferredY : 0 };
    STATE.open = false;
    render();
    $gamePlayer.reserveTransfer(mapId, hasCoords ? preferredX : 1, hasCoords ? preferredY : 1, 2, 0);
  }

  function clearActorSurvivalStates(actor, isFh1) {
    if (!actor || typeof actor.removeState !== "function") return;
    if (isFh1) {
      // Clear F&H1 Hunger LVL 1..5 (39..43), Fear LVL 1..5 (44..48), Panophobia (67),
      // and limb/bleeding/infection states (3,4,5,14,19,31,55,56) safely while preserving actor alive
      const fh1States = [3, 4, 5, 14, 19, 31, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 55, 56, 67];
      fh1States.forEach((stId) => {
        try {
          if (typeof actor.isStateAffected === "function" ? actor.isStateAffected(stId) : true) {
            actor.removeState(stId);
          }
        } catch (_) {}
      });
    }
  }

  function resetFh1SurvivalVars() {
    if (!inGame()) return;
    const prevVars = [];
    // V27 HUNGER, V106 TempHUNGER, V138..V150 HUNGER_*, V230..V250 *_infection_*, V399 fear_mind
    const zeroVars = [27, 106, 399];
    for (let i = 138; i <= 150; i++) zeroVars.push(i);
    for (let i = 230; i <= 250; i++) zeroVars.push(i);
    zeroVars.forEach((vid) => {
      if (vid < $dataSystem.variables.length) {
        const cur = $gameVariables.value(vid);
        if (cur !== 0) {
          prevVars.push([vid, cur]);
          $gameVariables.setValue(vid, 0);
        }
      }
    });
    if (prevVars.length) pushUndo({ label: "F&H1 Survival Reset", vars: prevVars });
  }

  function healParty() {
    if (!inGame()) return;
    const profile = detectGameProfile();
    const isFh1 = profile.id === "fh1";
    $gameParty.members().forEach((actor) => {
      if (!actor) return;
      if (typeof actor.recoverAll === "function") actor.recoverAll();
      clearActorSurvivalStates(actor, isFh1);
      actor.setHp(actor.mhp);
      actor.setMp(actor.mmp);
      if (typeof actor.refresh === "function") actor.refresh();
    });
    if (isFh1) resetFh1SurvivalVars();
    notify(STATE.lang === "es"
      ? (isFh1 ? "Grupo curado + Hambre/Miedo/Extremidades limpias" : "Grupo curado al 100%")
      : (isFh1 ? "Party healed + Hunger/Fear/Limbs cleared" : "Party healed (HP/MP/States)"));
  }

  function applySpeedAndNoClip() {
    if (!onMap()) return;
    if ($gameMap.isEventRunning() || $gamePlayer.isMoveRouteForcing()) return;
    $gamePlayer.setThrough(STATE.noClip);
    $gamePlayer.setMoveSpeed(STATE.speedLevel === 2 ? 6 : (STATE.speedLevel === 1 ? 5 : 4));
  }

  function unstuckPositionOnly() {
    if (!onMap()) { notify(t("mapOnly")); return; }
    try {
      const prev = { x: $gamePlayer.x, y: $gamePlayer.y };
      $gamePlayer._waitCount = 0;
      $gamePlayer._through = STATE.noClip;
      const safe = findNearestPassableTile($gamePlayer.x, $gamePlayer.y, 8);
      if (safe && safe.moved) {
        pushUndo({ label: "Unstuck", pos: prev });
        $gamePlayer.locate(safe.x, safe.y);
        $gamePlayer.center(safe.x, safe.y);
        notify((STATE.lang === "es" ? "Movido a tile segura" : "Moved to safe tile") + ` (${safe.x}, ${safe.y})`);
      } else {
        $gamePlayer.center($gamePlayer.x, $gamePlayer.y);
        notify(STATE.lang === "es" ? "Ya estás en una tile caminable" : "Already on a walkable tile");
      }
    } catch (e) {
      notify("Err: " + e.message);
    }
  }

  function abortInterpreter() {
    if (!onMap()) { notify(t("mapOnly")); return; }
    if (!window.confirm(STATE.lang === "es"
      ? "¿Abortar el intérprete/escena actual? Úsalo solo si estás congelado."
      : "Abort the active cutscene/interpreter? Use only if softlocked.")) return;
    if ($gameMap._interpreter) $gameMap._interpreter.clear();
    if ($gameMessage) $gameMessage.clear();
    if ($gamePlayer) $gamePlayer._moveRouteForcing = false;
    if (SceneManager._scene && SceneManager._scene._messageWindow) {
      SceneManager._scene._messageWindow.terminateMessage();
    }
    notify(STATE.lang === "es" ? "Intérprete limpiado" : "Interpreter cleared");
  }

  function buildSnapshot() {
    if (!inGame()) return "{}";
    const profile = detectGameProfile();
    const activeSw = [];
    for (let i = 1; i < $dataSystem.switches.length; i++) {
      const name = $dataSystem.switches[i];
      if ($gameSwitches.value(i) && name && profile.storyRegex.test(name)) {
        activeSw.push([i, name]);
      }
    }
    const gods = {};
    profile.godAffinityVars.forEach((g) => { gods[g.label] = $gameVariables.value(g.id); });
    return JSON.stringify({
      pluginVersion: VERSION,
      profile: profile.id,
      scene: getSceneLabel(),
      mapId: $gameMap.mapId(),
      mapName: $dataMapInfos[$gameMap.mapId()] ? $dataMapInfos[$gameMap.mapId()].name : "",
      pos: { x: $gamePlayer.x, y: $gamePlayer.y },
      godAffinities: gods,
      party: $gameParty.members().map((a) => ({
        id: a.actorId(), name: a.name(), hp: a.hp, mhp: a.mhp, mp: a.mp, mmp: a.mmp,
      })),
      activeKeySwitches: activeSw.slice(0, 80),
    }, null, 2);
  }

  //===========================================================================
  // Live Canvas Overlay (DPR-Aware, Auto-Clears Off Map, Smooth Mode)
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

  function clearOverlayCanvas() {
    const cv = document.getElementById("tad-overlay");
    if (cv && !STATE._ovCleared && cv.width > 0) {
      const ctx = cv.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
      STATE._ovCleared = true;
      STATE._ovKey = "";
    }
  }

  function getCanvasRect() {
    const gc = document.getElementById("GameCanvas");
    if (!gc) return null;
    const rect = gc.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return rect;
  }

  function mapCoordsToViewport(sx, sy, rect) {
    const gw = (typeof Graphics !== "undefined" && Graphics.width) || rect.width;
    const gh = (typeof Graphics !== "undefined" && Graphics.height) || rect.height;
    return {
      x: rect.left + (sx / gw) * rect.width,
      y: rect.top + (sy / gh) * rect.height,
      tw: ($gameMap.tileWidth() / gw) * rect.width,
      th: ($gameMap.tileHeight() / gh) * rect.height,
    };
  }

  function drawLiveOverlay(force) {
    const active = (STATE.overlayEvents || STATE.overlayPass) && onMap() && !STATE.open;
    if (!active) { clearOverlayCanvas(); return; }

    const rect = getCanvasRect();
    if (!rect) { clearOverlayCanvas(); return; }

    const cv = getOverlayCanvas();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (cv.width !== vw || cv.height !== vh) {
      cv.width = vw;
      cv.height = vh;
      force = true;
    }

    const dx = Math.round($gameMap.displayX() * 100);
    const dy = Math.round($gameMap.displayY() * 100);
    const px = $gamePlayer.x;
    const py = $gamePlayer.y;
    const rk = `${Math.round(rect.left)},${Math.round(rect.top)},${Math.round(rect.width)}x${Math.round(rect.height)}`;
    const key = `${$gameMap.mapId()}|${dx},${dy}|${px},${py}|${rk}|${STATE.overlayEvents ? 1 : 0}${STATE.overlayPass ? 1 : 0}${STATE.overlayLabels ? 1 : 0}`;
    if (!force && STATE._ovKey === key) return;
    STATE._ovKey = key;
    STATE._ovCleared = false;

    const ctx = cv.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    if (STATE.overlayPass) {
      const tw = $gameMap.tileWidth();
      const th = $gameMap.tileHeight();
      const dispX = $gameMap.displayX();
      const dispY = $gameMap.displayY();
      for (let ty = py - 7; ty <= py + 7; ty++) {
        for (let tx = px - 10; tx <= px + 10; tx++) {
          if (!$gameMap.isValid(tx, ty)) continue;
          const v = mapCoordsToViewport((tx - dispX) * tw, (ty - dispY) * th, rect);
          const passable = [2, 4, 6, 8].some((d) => $gameMap.isPassable(tx, ty, d));
          if (passable) {
            ctx.strokeStyle = "rgba(80, 220, 120, 0.28)";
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
        const v = mapCoordsToViewport(ev.screenX(), ev.screenY(), rect);
        const bx = v.x - v.tw / 2;
        const by = v.y - v.th;
        ctx.fillStyle = meta.fill;
        ctx.fillRect(bx, by, v.tw, v.th);
        ctx.strokeStyle = meta.color;
        ctx.lineWidth = (trig === 3 || trig === 4) ? 2.2 : 1.4;
        ctx.strokeRect(bx, by, v.tw, v.th);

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
          ctx.fillStyle = "rgba(10, 8, 14, 0.82)";
          ctx.fillRect(bx, by - 13, twm, 12);
          ctx.fillStyle = meta.color;
          ctx.fillText(label, bx + 3, by - 2);
        }
      }
    }
  }

  //===========================================================================
  // RPG Maker MV Hooks (Safe Coexistence with ABYSS / TY Plugins)
  //===========================================================================
  if (typeof Scene_Map !== "undefined" && Scene_Map.prototype) {
    const _Scene_Map_onMapLoaded = Scene_Map.prototype.onMapLoaded;
    if (typeof _Scene_Map_onMapLoaded === "function") {
      Scene_Map.prototype.onMapLoaded = function () {
        _Scene_Map_onMapLoaded.call(this);
        if (STATE._pendingSafeSpawn && inGame() && $gameMap.mapId() === STATE._pendingSafeSpawn.mapId) {
          const req = STATE._pendingSafeSpawn;
          STATE._pendingSafeSpawn = null;
          const tx = req.hasCoords ? req.x : Math.floor($gameMap.width() / 2);
          const ty = req.hasCoords ? req.y : Math.floor($gameMap.height() / 2);
          const safe = findNearestPassableTile(tx, ty, Math.max($gameMap.width(), $gameMap.height()));
          if (safe) {
            $gamePlayer.locate(safe.x, safe.y);
            $gamePlayer.center(safe.x, safe.y);
          }
          clearScreenTintsAndFogs();
          STATE._ovKey = "";
        }
      };
    }

    const _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
      _Scene_Map_update.call(this);
      if (!inGame()) return;
      const busy = $gameMap.isEventRunning() || $gamePlayer.isMoveRouteForcing();
      if (!busy) {
        if (STATE.noClip && !$gamePlayer.isThrough()) $gamePlayer.setThrough(true);
        if (STATE.speedLevel > 0) {
          const want = STATE.speedLevel === 2 ? 6 : 5;
          if ($gamePlayer.moveSpeed() !== want) $gamePlayer.setMoveSpeed(want);
        }
      }
      const fc = (typeof Graphics !== "undefined" && Graphics.frameCount) || 0;
      if (STATE.godMode && fc % 30 === 0) {
        $gameParty.members().forEach((actor) => {
          if (!actor) return;
          if (actor.hp < actor.mhp) actor.setHp(actor.mhp);
          if (actor.mp < actor.mmp) actor.setMp(actor.mmp);
        });
      }
      if (fc % 10 === 0) drawLiveOverlay(fc % 60 === 0);
    };
  }

  ["Scene_Battle", "Scene_Menu", "Scene_Gameover", "Scene_Title"].forEach((scName) => {
    const sc = (typeof window !== "undefined") ? window[scName] : undefined;
    if (sc && sc.prototype && typeof sc.prototype.start === "function") {
      const _orig = sc.prototype.start;
      sc.prototype.start = function () {
        _orig.call(this);
        clearOverlayCanvas();
        if (scName === "Scene_Title") resetTransientCheats();
      };
    }
  });

  if (typeof DataManager !== "undefined" && typeof DataManager.loadGame === "function") {
    const _DataManager_loadGame = DataManager.loadGame;
    DataManager.loadGame = function (savefileId) {
      const ok = _DataManager_loadGame.call(this, savefileId);
      if (ok) {
        resetTransientCheats();
        STATE.undoStack = [];
      }
      return ok;
    };
  }

  //===========================================================================
  // Styles
  //===========================================================================
  function injectStyles() {
    if (document.getElementById("tad-styles")) return;
    const style = document.createElement("style");
    style.id = "tad-styles";
    style.textContent = `
      #tad-fab {
        position: fixed; z-index: 2147483647; width: 48px; height: 48px; border-radius: 50%;
        border: 1.5px solid #c9a961; background: rgba(16,12,22,0.88); color: #f3ead2;
        font-size: 22px; line-height: 46px; text-align: center;
        box-shadow: 0 4px 16px rgba(0,0,0,0.7); user-select: none; touch-action: none;
        cursor: pointer; font-family: 'Segoe UI', Roboto, Arial, sans-serif; pointer-events: auto;
      }
      #tad-fab:active { transform: scale(0.93); background: rgba(139,30,36,0.92); }
      #tad-quickbar {
        position: fixed; left: 10px; bottom: 10px; z-index: 99997; display: none; gap: 6px;
        background: rgba(11,9,15,0.80); padding: 6px; border-radius: 10px;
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
        background: rgba(10,8,14,0.97); border: 1.5px solid #c9a961; border-radius: 10px;
        color: #efe7d2; font-family: 'Segoe UI', Roboto, Arial, sans-serif; font-size: 14px;
        box-shadow: 0 12px 44px rgba(0,0,0,0.9); overflow: hidden; touch-action: manipulation;
      }
      #tad-panel.open { display: flex; }
      #tad-header {
        display: flex; flex-shrink: 0; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; background: linear-gradient(90deg,#1e1118,#100c17);
        border-bottom: 1px solid rgba(201,169,97,0.4);
      }
      #tad-title { font-family: Georgia, serif; font-weight: 700; font-size: 15px; color: #f3ead2; display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
      .tad-chip {
        font-family: ui-monospace, monospace; font-size: 10.5px; padding: 2px 6px;
        border-radius: 4px; background: #261b33; border: 1px solid rgba(201,169,97,0.4); color: #f0d797;
      }
      .tad-chip.battle { background: #4a1920; border-color: #d45b63; color: #ffd9dc; }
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
      .tad-btn:disabled { opacity: 0.42; cursor: not-allowed; }
      .tad-btn.on { background: #23422b; border-color: #6bc97d; color: #eaffef; }
      .tad-btn.warn { background: #3c171c; border-color: #d45b63; }
      .tad-btn.sm { min-height: 36px; padding: 4px 9px; font-size: 12px; }
      .tad-section {
        margin: 12px 0 6px; padding-bottom: 4px; border-bottom: 1px solid rgba(201,169,97,0.25);
        color: #c9a961; font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px;
      }
      .tad-search-wrap { display: flex; gap: 6px; margin-bottom: 8px; }
      .tad-search {
        flex: 1 1 auto; width: 100%; box-sizing: border-box; min-height: 42px; padding: 8px 12px;
        border-radius: 6px; border: 1px solid rgba(201,169,97,0.45); background: #181320;
        color: #f3ead2; font-size: 14px;
      }
      .tad-clear-btn {
        min-width: 42px; min-height: 42px; border-radius: 6px;
        border: 1px solid rgba(201,169,97,0.45); background: #2d1217; color: #f3ead2;
        font-size: 15px; font-weight: 700; cursor: pointer; flex-shrink: 0;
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
      .tad-warn-box {
        padding: 8px 10px; margin-bottom: 10px; border-radius: 6px;
        background: rgba(90, 26, 34, 0.45); border-left: 3px solid #d45b63;
        font-size: 12px; color: #f3d5d8; line-height: 1.4;
      }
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

  //===========================================================================
  // Render Helpers (Search Inputs Separated From #tad-results)
  //===========================================================================
  function renderStatus(body) {
    const profile = detectGameProfile();
    const mapReady = onMap();
    const battleNow = inBattle();
    const mapInfo = inGame() && $dataMapInfos[$gameMap.mapId()]
      ? `${$dataMapInfos[$gameMap.mapId()].name} (ID ${$gameMap.mapId()})`
      : `Map ${inGame() ? $gameMap.mapId() : "?"}`;
    const pos = inGame() ? `${$gamePlayer.x}, ${$gamePlayer.y}` : "?, ?";
    const warnHtml = profile.portQuirksWarning
      ? `<div class="tad-warn-box">${esc(profile.portQuirksWarning[STATE.lang] || profile.portQuirksWarning.en)}</div>`
      : "";

    let battleSection = "";
    if (battleNow) {
      const troop = $gameTroop.troop ? $gameTroop.troop() : null;
      const scripted = troop && Array.isArray(troop.pages) && troop.pages.length > 0;
      battleSection = `
        <div class="tad-section">Battle Tools ${scripted ? "• ⚠ Scripted Troop" : ""}</div>
        <div class="tad-grid">
          <button class="tad-btn warn" data-act="win-battle">${t("winBattle")}</button>
          <button class="tad-btn" data-act="flee-battle">${t("fleeBattle")}</button>
        </div>
        ${$gameTroop.members().map((e) => `
          <div class="tad-row">
            <div class="tad-row-info">
              <div class="tad-row-name">${esc(e.name())} ${e.isDead() ? "(DEAD)" : ""}</div>
              <div class="tad-row-meta">HP ${e.hp}/${e.mhp} • MP ${e.mp}/${e.mmp}</div>
            </div>
          </div>`).join("")}`;
    }

    body.innerHTML = `
      <div class="tad-note"><b>${esc(profile.title)}</b> • <b>${esc(mapInfo)}</b> • Pos: <b>(${pos})</b> • <code>v${VERSION}</code></div>
      ${warnHtml}
      ${battleSection}
      <div class="tad-grid">
        <button class="tad-btn" data-act="heal" ${inGame() ? "" : "disabled"}>${t("heal")}</button>
        <button class="tad-btn ${STATE.godMode ? "on" : ""}" data-act="god" ${inGame() ? "" : "disabled"}>${t("god")}: ${STATE.godMode ? "ON" : "OFF"}</button>
        <button class="tad-btn ${STATE.noClip ? "on" : ""}" data-act="noclip" ${mapReady ? "" : "disabled"}>${t("noclip")}: ${STATE.noClip ? "ON" : "OFF"}</button>
        <button class="tad-btn ${STATE.speedLevel > 0 ? "on" : ""}" data-act="speed" ${mapReady ? "" : "disabled"}>${t("speed")}: ${STATE.speedLevel + 1}×</button>
        <button class="tad-btn" data-act="save" ${mapReady ? "" : "disabled"}>${t("save")}</button>
        ${profile.teleportCommonEventId ? `<button class="tad-btn" data-act="ce-teleport" ${mapReady ? "" : "disabled"}>${t("ceTp")}</button>` : ""}
        ${profile.hasHexenMap ? `<button class="tad-btn" data-act="goto-hexen" ${mapReady ? "" : "disabled"}>${t("hexenJump")} (#${profile.hexenMapId})</button>` : ""}
        ${STATE._lastReturnPos && mapReady ? `<button class="tad-btn on" data-act="return-bookmark">${t("returnBookmark")} (#${STATE._lastReturnPos.mapId})</button>` : ""}
        <button class="tad-btn warn" data-act="unstuck" ${mapReady ? "" : "disabled"}>${t("unstuck")}</button>
        <button class="tad-btn" data-act="undo" ${STATE.undoStack.length ? "" : "disabled"}>${t("undo")} (${STATE.undoStack.length})</button>
        <button class="tad-btn" data-act="snapshot" ${inGame() ? "" : "disabled"}>${t("snapshot")}</button>
        <button class="tad-btn warn" data-act="native-debug" ${inGame() ? "" : "disabled"}>${t("nativeDbg")}</button>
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

  function renderCeResults(container) {
    const q = STATE.ceQuery.trim().toLowerCase();
    const ceMatches = [];
    if (typeof $dataCommonEvents !== "undefined" && Array.isArray($dataCommonEvents)) {
      for (let i = 1; i < $dataCommonEvents.length; i++) {
        const ce = $dataCommonEvents[i];
        if (!ce || !ce.name) continue;
        if (q && !ce.name.toLowerCase().includes(q) && String(i) !== q) continue;
        ceMatches.push(ce);
        if (ceMatches.length >= 25) break;
      }
    }
    container.innerHTML = ceMatches.map((ce) => `
      <div class="tad-row">
        <div class="tad-row-info"><div class="tad-row-name">${esc(ce.name)} <span class="tad-row-meta">(CE #${ce.id})</span></div></div>
        <div class="tad-row-actions"><button class="tad-btn sm" data-act="run-ce" data-id="${ce.id}" ${onMap() ? "" : "disabled"}>Run</button></div>
      </div>`).join("") || `<div class="tad-note">No matches.</div>`;
  }

  function renderOverlayTab(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const blockers = onMap() ? $gameMap.events().filter((ev) => {
      if (!ev || !ev.page) return false;
      const p = ev.page();
      return p && (p.trigger === 3 || p.trigger === 4);
    }) : [];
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

    const perf = (typeof window !== "undefined" && window.FungerMobilePerf && window.FungerMobilePerf.getConfig)
      ? window.FungerMobilePerf.getConfig()
      : null;
    const perfHtml = perf ? `
      <div class="tad-section">Mobile Perf &amp; WebGL Shield (FungerMobilePerf)</div>
      <div class="tad-grid">
        <button class="tad-btn ${perf.lightInterval > 1 ? "on" : ""}" data-act="perf-light">Light Interval: ${perf.lightInterval}f</button>
        <button class="tad-btn ${perf.disableFilters ? "on" : ""}" data-act="perf-filters">Disable Shaders: ${perf.disableFilters ? "ON" : "OFF"}</button>
        <button class="tad-btn ${perf.disableFogs ? "on" : ""}" data-act="perf-fogs">Hide Fog Layer: ${perf.disableFogs ? "ON" : "OFF"}</button>
        <button class="tad-btn ${perf.capDpr ? "on" : ""}" data-act="perf-dpr">1:1 DPR Cap: ${perf.capDpr ? "ON" : "OFF"}</button>
      </div>` : "";

    body.innerHTML = `
      ${perfHtml}
      <div class="tad-section">Live Map Overlays (Smooth Mode default)</div>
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
        <button class="tad-btn warn" data-act="unstuck" ${onMap() ? "" : "disabled"}>${t("unstuck")}</button>
        <button class="tad-btn warn" data-act="clear-interp" ${onMap() ? "" : "disabled"}>${t("clearInterp")}</button>
        <button class="tad-btn warn" data-act="reset-map-ss" ${onMap() ? "" : "disabled"}>Reset Map Self-Switches</button>
        <button class="tad-btn" data-act="undo" ${STATE.undoStack.length ? "" : "disabled"}>${t("undo")} (${STATE.undoStack.length})</button>
      </div>
      <div class="tad-section">${t("activeBlockers")} (${blockers.length})</div>
      ${blockerHtml}
      <div class="tad-section">${t("ceRunner")}</div>
      <div class="tad-search-wrap"><input id="tad-ce-search" class="tad-search" type="text" placeholder="Search Common Event (e.g. teleport, hexen, save)..." value="${esc(STATE.ceQuery)}" /><button type="button" class="tad-clear-btn" data-clear="tad-ce-search">✕</button></div>
      <div id="tad-results"></div>
    `;
    renderCeResults(document.getElementById("tad-results"));
  }

  function renderWorldResults(container) {
    const profile = detectGameProfile();
    const q = STATE.worldQuery.trim().toLowerCase();
    const isSw = STATE.worldMode === "sw";
    const srcArr = isSw ? $dataSystem.switches : $dataSystem.variables;
    const matches = [];
    for (let i = 1; i < srcArr.length; i++) {
      const name = srcArr[i] || "";
      if (!q && !name) continue;
      if (!q && !profile.storyRegex.test(name)) continue;
      if (q && !name.toLowerCase().includes(q) && String(i) !== q) continue;
      matches.push({ id: i, name: name || "(unnamed)" });
      if (matches.length >= 60) break;
    }
    container.innerHTML = matches.map((m) => isSw ? `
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
      </div>`).join("") || `<div class="tad-note">No matches.</div>`;
  }

  function renderWorld(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const profile = detectGameProfile();
    const isSw = STATE.worldMode === "sw";

    let presetHtml = "";
    if (profile.id === "termina") {
      const chReady = $gameSwitches.value(1151) && $gameSwitches.value(1977) && $gameSwitches.value(2023) && $gameSwitches.value(2024) && $gameSwitches.value(2025) && $gameSwitches.value(2026);
      const all14Ready = profile.contestantSoulSwitches.every((s) => $gameSwitches.value(s.id));
      const chambaraReady = $gameSwitches.value(1151) && $gameSwitches.value(1183);
      const leader = $gameParty.leader();
      const hasChSkill = leader && typeof leader.hasSkill === "function" && leader.hasSkill(799);
      presetHtml = `
        <div class="tad-section">One-Tap Highlights, Souls &amp; NG+ (Termina)</div>
        <div class="tad-grid">
          <button class="tad-btn ${all14Ready ? "on" : ""}" data-act="all-souls">✦ All Contestant Souls (14 incl. Tanaka &amp; Pav)</button>
          <button class="tad-btn on" data-act="max-gods">✦ Max God Affinities (cap 2–3)</button>
          <button class="tad-btn on" data-act="all-bibles">✦ All Skin Bibles (6)</button>
          <button class="tad-btn on" data-act="unlock-ngplus">✦ Unlock NG+ Global Meta (A/B/C)</button>
          <button class="tad-btn ${chambaraReady ? "on" : "warn"}" data-act="unlock-tormented">🔥 Tormented One / Chambara (#1151)</button>
          <button class="tad-btn ${hasChSkill && chReady ? "on" : "warn"}" data-act="fix-chains">⛓ Fix Chains of Torment (#799)</button>
        </div>
        <div class="tad-note"><b>Hexen Notes:</b> Contestant Souls now include <b>Tanaka (#738)</b> &amp; <b>Pav (#739)</b>. Chambara's right-side Hexen node uses <b>SW 1151 (Tormented_one1)</b> + prerequisite <b>SW 2024 (Black Orb)</b>; learning Chains of Torment sets <code>Skill #799</code> + full tree flags (<code>1151/1977/2023-2026</code>) so both Map031 nodes and skill work cleanly. Note: Rher (<code>V263</code>) drops during intro/table events, so use <b>Max God Affinities</b> after intro.</div>
        <div class="tad-section">1-Tap Ending Cutscenes (Map 154)</div>
        <div class="tad-grid">
          <button class="tad-btn warn" data-act="play-ending" data-end="A" ${onMap() ? "" : "disabled"}>🎬 Ending A (Logic)</button>
          <button class="tad-btn warn" data-act="play-ending" data-end="B" ${onMap() ? "" : "disabled"}>🎬 Ending B (Rher)</button>
          <button class="tad-btn warn" data-act="play-ending" data-end="C" ${onMap() ? "" : "disabled"}>🎬 Ending C (Sulfur)</button>
        </div>`;
    } else if (profile.id === "fh1") {
      const torchTimer = $gameVariables.value(398);
      const fearMind = $gameVariables.value(399);
      const hungerVar = $gameVariables.value(27);
      presetHtml = `
        <div class="tad-section">F&amp;H1 Survival &amp; Empty Scroll Tools</div>
        <div class="tad-grid">
          <button class="tad-btn on" data-act="max-gods">✦ Max God Affinities (V162–165)</button>
          <button class="tad-btn" data-act="var-set" data-id="398" data-val="100">🔥 Torch Timer = 100 (now ${torchTimer})</button>
          <button class="tad-btn" data-act="heal">♥ Reset Hunger(${hungerVar})/Fear(${fearMind})/Limbs</button>
          ${(profile.quickCes || []).map((c) => `<button class="tad-btn" data-act="run-ce" data-id="${c.id}" ${onMap() ? "" : "disabled"}>📜 ${esc(c.label)}</button>`).join("")}
        </div>`;
    }

    const secretMaps = profile.secretMaps.filter((m) => !!$dataMapInfos[m.id]);
    const secretHtml = secretMaps.length ? `
      <div class="tad-section">Secret / Cut Maps (${esc(profile.shortName)})</div>
      <div class="tad-grid">
        ${secretMaps.map((m) => `<button class="tad-btn warn" data-act="goto-map" data-id="${m.id}" ${typeof m.x === "number" ? `data-x="${m.x}" data-y="${m.y}"` : ""} ${onMap() ? "" : "disabled"}>${esc(m.label)} (#${m.id})</button>`).join("")}
      </div>` : "";

    let godsHtml = "";
    if (profile.godAffinityVars.length) {
      godsHtml = `<div class="tad-section">God Affinities</div>` + profile.godAffinityVars.map((g) => `
        <div class="tad-row">
          <div class="tad-row-info">
            <div class="tad-row-name">${esc(g.label)}</div>
            <div class="tad-row-meta">Var #${g.id} = <b>${$gameVariables.value(g.id)}</b> (safe cap ${g.max})</div>
          </div>
          <div class="tad-row-actions">
            <button class="tad-btn sm" data-act="var-add" data-id="${g.id}" data-delta="-1">-1</button>
            <button class="tad-btn sm" data-act="var-add" data-id="${g.id}" data-delta="1">+1</button>
            <button class="tad-btn sm" data-act="var-set" data-id="${g.id}" data-val="${g.max}">Max ${g.max}</button>
          </div>
        </div>`).join("");
    } else if (profile.godAffinityMatchers && profile.godAffinityMatchers.length) {
      const resolved = [];
      profile.godAffinityMatchers.forEach((m) => {
        findVarIdsByRegex(m.pattern).slice(0, 3).forEach((v) => resolved.push({ ...v, max: m.max }));
      });
      if (resolved.length) {
        godsHtml = `<div class="tad-section">Dynamic God Affinity Vars (${esc(profile.shortName)})</div>` + resolved.map((v) => `
          <div class="tad-row">
            <div class="tad-row-info">
              <div class="tad-row-name">${esc(v.name)}</div>
              <div class="tad-row-meta">Var #${v.id} = <b>${$gameVariables.value(v.id)}</b></div>
            </div>
            <div class="tad-row-actions">
              <button class="tad-btn sm" data-act="var-add" data-id="${v.id}" data-delta="-1">-1</button>
              <button class="tad-btn sm" data-act="var-add" data-id="${v.id}" data-delta="1">+1</button>
              <button class="tad-btn sm" data-act="var-prompt" data-id="${v.id}">Set</button>
            </div>
          </div>`).join("");
      }
    }

    const biblesHtml = profile.skinBibleSwitches.length
      ? `<div class="tad-section">Skin Bibles</div><div class="tad-grid">` + profile.skinBibleSwitches.map((b) => {
          const on = $gameSwitches.value(b.id);
          return `<button class="tad-btn sm ${on ? "on" : ""}" data-act="bible" data-id="${b.id}" data-item="${b.itemId}">${esc(b.label)}: ${on ? "ON" : "OFF"}</button>`;
        }).join("") + `</div>`
      : "";

    const portalsHtml = profile.portalSwitches.length
      ? `<div class="tad-section">Blood Portal Triggers</div><div class="tad-grid">` + profile.portalSwitches.map((p) => {
          const on = $gameSwitches.value(p.id);
          return `<button class="tad-btn sm ${on ? "on" : ""}" data-act="sw-toggle" data-id="${p.id}">${esc(p.label)}: ${on ? "ON" : "OFF"}</button>`;
        }).join("") + `</div>`
      : "";

    body.innerHTML = `
      ${presetHtml}
      ${secretHtml}
      ${godsHtml}
      ${biblesHtml}
      ${portalsHtml}
      <div class="tad-section">Live Switch &amp; Variable Inspector (${esc(profile.shortName)})</div>
      <div class="tad-grid">
        <button class="tad-btn sm ${isSw ? "on" : ""}" data-act="world-mode" data-mode="sw">Switches (${$dataSystem.switches.length - 1})</button>
        <button class="tad-btn sm ${!isSw ? "on" : ""}" data-act="world-mode" data-mode="var">Variables (${$dataSystem.variables.length - 1})</button>
      </div>
      <div class="tad-search-wrap"><input id="tad-world-search" class="tad-search" type="text" placeholder="${t("searchPlaceholder")}" value="${esc(STATE.worldQuery)}" /><button type="button" class="tad-clear-btn" data-clear="tad-world-search">✕</button></div>
      <div id="tad-results"></div>
    `;
    renderWorldResults(document.getElementById("tad-results"));
  }

  function renderSkillResults(container) {
    const q = STATE.skillQuery.trim().toLowerCase();
    const matches = [];
    for (let i = 1; i < $dataSkills.length; i++) {
      const sk = $dataSkills[i];
      if (!sk || !sk.name) continue;
      if (!q && !/(rher|moon|golden gate|mind read|reveal aura|gro-goroth|hurting|black orb|combustion|pyromancy|necromancy|blood golem|sylvian|healing whispers|loving whispers|pheromones|vinushka|roots|thorns|alll-mer|blood portal|longinus|inverse crown|rot|mischief|flocks|locust|swarm|healing)/i.test(sk.name + " " + (sk.description || ""))) continue;
      if (q && !sk.name.toLowerCase().includes(q) && !(sk.description || "").toLowerCase().includes(q) && String(i) !== q) continue;
      matches.push(sk);
      if (matches.length >= 60) break;
    }
    const leader = $gameParty.leader();
    container.innerHTML = matches.map((sk) => `
      <div class="tad-row">
        <div class="tad-row-info">
          <div class="tad-row-name">${esc(sk.name)} <span class="tad-row-meta">(#${sk.id} • MP ${sk.mpCost || 0})</span></div>
          <div class="tad-row-meta">${esc((sk.description || "").replace(/\n/g, " ").slice(0, 110))}</div>
        </div>
        <div class="tad-row-actions">
          <button class="tad-btn sm ${leader && leader.hasSkill(sk.id) ? "on" : ""}" data-act="learn-skill" data-id="${sk.id}">${leader && leader.hasSkill(sk.id) ? "Known" : "Learn"}</button>
        </div>
      </div>`).join("") || `<div class="tad-note">No matches.</div>`;
  }

  function renderHexen(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const profile = detectGameProfile();
    const soulId = profile.soulStoneItemId || findItemIdByRegex(/^soul\s*stone$/i);

    body.innerHTML = `
      <div class="tad-grid">
        ${soulId ? `<button class="tad-btn" data-act="add-item" data-id="${soulId}" data-qty="50">+50 Soul Stones</button>` : ""}
        ${profile.hasHexenMap ? `<button class="tad-btn" data-act="goto-hexen" ${onMap() ? "" : "disabled"}>${t("hexenJump")}</button>` : ""}
        <button class="tad-btn ${STATE.skillAllParty ? "on" : ""}" data-act="skill-party">Target: ${STATE.skillAllParty ? "All Party" : "Leader"}</button>
      </div>
      <div class="tad-search-wrap"><input id="tad-skill-search" class="tad-search" type="text" placeholder="rher, golden gate, mind read, black orb..." value="${esc(STATE.skillQuery)}" /><button type="button" class="tad-clear-btn" data-clear="tad-skill-search">✕</button></div>
      <div id="tad-results"></div>
    `;
    renderSkillResults(document.getElementById("tad-results"));
  }

  function renderMapResults(container) {
    const q = STATE.mapQuery.trim().toLowerCase();
    const mapMatches = [];
    for (let i = 1; i < $dataMapInfos.length; i++) {
      const m = $dataMapInfos[i];
      if (!m) continue;
      if (q && !(m.name || "").toLowerCase().includes(q) && String(i) !== q) continue;
      mapMatches.push(m);
      if (mapMatches.length >= 40) break;
    }
    container.innerHTML = mapMatches.map((m) => `
      <div class="tad-row">
        <div class="tad-row-info"><div class="tad-row-name">${esc(m.name || "(unnamed)")} <span class="tad-row-meta">(ID #${m.id})</span></div></div>
        <div class="tad-row-actions"><button class="tad-btn sm" data-act="goto-map" data-id="${m.id}" ${onMap() ? "" : "disabled"}>Warp</button></div>
      </div>`).join("") || `<div class="tad-note">No matches.</div>`;
  }

  function renderMaps(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const events = onMap() ? $gameMap.events().filter(Boolean).slice(0, 50) : [];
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

    body.innerHTML = `
      <div class="tad-section">Warp to Any Map (Safe Auto-Spawn)</div>
      <div class="tad-search-wrap"><input id="tad-map-search" class="tad-search" type="text" placeholder="hexen, bunker, tower, test, person..." value="${esc(STATE.mapQuery)}" /><button type="button" class="tad-clear-btn" data-clear="tad-map-search">✕</button></div>
      <div id="tad-results"></div>
      <div class="tad-section">Current Map Events (${events.length})</div>
      ${evRows || `<div class="tad-note">${onMap() ? "No events." : t("mapOnly")}</div>`}
    `;
    renderMapResults(document.getElementById("tad-results"));
  }

  function renderItemResults(container) {
    const cat = STATE.itemCat;
    const db = cat === "weapon"
      ? ((typeof $dataWeapons !== "undefined" && Array.isArray($dataWeapons)) ? $dataWeapons : [])
      : (cat === "armor"
        ? ((typeof $dataArmors !== "undefined" && Array.isArray($dataArmors)) ? $dataArmors : [])
        : $dataItems);
    const q = STATE.itemQuery.trim().toLowerCase();
    const matches = [];
    for (let i = 1; i < db.length; i++) {
      const e = db[i];
      if (!e || !e.name) continue;
      if (q && !e.name.toLowerCase().includes(q) && String(i) !== q) continue;
      matches.push(e);
      if (matches.length >= 60) break;
    }
    container.innerHTML = matches.map((e) => `
      <div class="tad-row">
        <div class="tad-row-info"><div class="tad-row-name">${esc(e.name)} <span class="tad-row-meta">(#${e.id})</span></div></div>
        <div class="tad-row-actions">
          <button class="tad-btn sm" data-act="spawn" data-cat="${cat}" data-id="${e.id}" data-qty="1">+1</button>
          <button class="tad-btn sm" data-act="spawn" data-cat="${cat}" data-id="${e.id}" data-qty="10">+10</button>
        </div>
      </div>`).join("") || `<div class="tad-note">No matches.</div>`;
  }

  function renderItems(body) {
    if (!inGame()) { body.innerHTML = `<div class="tad-note">${t("noSave")}</div>`; return; }
    const cat = STATE.itemCat;
    const profile = detectGameProfile();
    const hasKit = profile.utilityKit.length > 0 || (profile.utilityKitMatchers && profile.utilityKitMatchers.length > 0);
    const quickItemsHtml = (profile.quickItems && profile.quickItems.length)
      ? `<div class="tad-section">${esc(profile.shortName)} Quick Items</div><div class="tad-grid">` +
        profile.quickItems.map((qi) => `<button class="tad-btn sm" data-act="add-item" data-id="${qi.id}" data-qty="${qi.qty}">+${qi.qty} ${esc(qi.label)}</button>`).join("") +
        `</div>`
      : "";
    body.innerHTML = `
      ${quickItemsHtml}
      <div class="tad-grid">
        ${hasKit ? `<button class="tad-btn" data-act="kit">Safe Utility Kit (${esc(profile.shortName)})</button>` : ""}
        <button class="tad-btn sm ${cat === "item" ? "on" : ""}" data-act="item-cat" data-cat="item">Items</button>
        <button class="tad-btn sm ${cat === "weapon" ? "on" : ""}" data-act="item-cat" data-cat="weapon">Weapons</button>
        <button class="tad-btn sm ${cat === "armor" ? "on" : ""}" data-act="item-cat" data-cat="armor">Armors</button>
      </div>
      <div class="tad-search-wrap"><input id="tad-item-search" class="tad-search" type="text" placeholder="soul stone, empty scroll, book..." value="${esc(STATE.itemQuery)}" /><button type="button" class="tad-clear-btn" data-clear="tad-item-search">✕</button></div>
      <div id="tad-results"></div>
    `;
    renderItemResults(document.getElementById("tad-results"));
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

  function bindSearchInput(id, stateKey, renderFn) {
    const el = document.getElementById(id);
    if (!el) return;
    ["keydown", "keyup", "keypress"].forEach((ev) => {
      el.addEventListener(ev, (e) => e.stopPropagation());
    });
    el.addEventListener("input", () => {
      STATE[stateKey] = el.value;
      clearTimeout(STATE._searchTimer);
      STATE._searchTimer = setTimeout(() => {
        const res = document.getElementById("tad-results");
        if (res) renderFn(res);
      }, 80);
    });
    const clr = document.querySelector(`[data-clear="${id}"]`);
    if (clr) {
      clr.addEventListener("click", () => {
        el.value = "";
        STATE[stateKey] = "";
        const res = document.getElementById("tad-results");
        if (res) renderFn(res);
        el.focus();
      });
    }
  }

  function render() {
    const panel = document.getElementById("tad-panel");
    if (!panel) return;
    panel.classList.toggle("open", STATE.open);
    syncQuickBar();
    drawLiveOverlay(true);
    if (!STATE.open) return;

    const profile = detectGameProfile();
    const sceneChip = getSceneLabel();
    const badge = document.getElementById("tad-badge");
    if (badge) {
      badge.textContent = `${profile.shortName} · ${sceneChip}`;
      badge.className = "tad-chip" + (sceneChip === "BATTLE" ? " battle" : "");
    }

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

    bindSearchInput("tad-world-search", "worldQuery", renderWorldResults);
    bindSearchInput("tad-skill-search", "skillQuery", renderSkillResults);
    bindSearchInput("tad-map-search", "mapQuery", renderMapResults);
    bindSearchInput("tad-item-search", "itemQuery", renderItemResults);
    bindSearchInput("tad-ce-search", "ceQuery", renderCeResults);
  }

  //===========================================================================
  // Action Dispatcher
  //===========================================================================
  function handleAction(btn) {
    const act = btn.dataset.act;
    if (!act || btn.disabled) return;
    const profile = detectGameProfile();
    try {
      if (act === "heal") { healParty(); render(); }
      else if (act === "heal-one") {
        const a = inGame() ? $gameActors.actor(Number(btn.dataset.id)) : null;
        if (a) {
          if (typeof a.recoverAll === "function") a.recoverAll();
          clearActorSurvivalStates(a, profile.id === "fh1");
          a.setHp(a.mhp);
          a.setMp(a.mmp);
          if (typeof a.refresh === "function") a.refresh();
          notify(`Healed ${a.name()}`);
        }
        render();
      }
      else if (act === "god") { STATE.godMode = !STATE.godMode; if (STATE.godMode) healParty(); notify(`God Mode ${STATE.godMode ? "ON" : "OFF"}`); render(); }
      else if (act === "noclip") { STATE.noClip = !STATE.noClip; applySpeedAndNoClip(); notify(`No-Clip ${STATE.noClip ? "ON" : "OFF"}`); render(); }
      else if (act === "speed") { STATE.speedLevel = (STATE.speedLevel + 1) % 3; applySpeedAndNoClip(); notify(`Speed ${STATE.speedLevel + 1}x`); render(); }
      else if (act === "undo") { applyUndo(); render(); }
      else if (act === "save") {
        if (!onMap()) { notify(t("mapOnly")); return; }
        if (profile.id === "fh1" && typeof DataManager !== "undefined" && typeof DataManager.latestSavefileId === "function" && DataManager.latestSavefileId() > 15) {
          notify(STATE.lang === "es" ? "⚠ Evita guardar sobre Slot 15 en F&H1 Android" : "⚠ Avoid saving past Slot 15 in F&H1 Android");
        }
        STATE.open = false; render(); SceneManager.push(Scene_Save);
      }
      else if (act === "ce-teleport") {
        if (!onMap() || !profile.teleportCommonEventId) { notify(t("mapOnly")); return; }
        STATE.open = false; render(); $gameTemp.reserveCommonEvent(profile.teleportCommonEventId);
      }
      else if (act === "goto-hexen") {
        if (!profile.hasHexenMap || !profile.hexenMapId) return;
        const sp = profile.hexenSpawn || {};
        safeWarpToMap(profile.hexenMapId, sp.x, sp.y);
      }
      else if (act === "return-bookmark") {
        if (!STATE._lastReturnPos) return;
        const bk = STATE._lastReturnPos;
        STATE._lastReturnPos = null;
        safeWarpToMap(bk.mapId, bk.x, bk.y, true);
      }
      else if (act === "perf-light") {
        if (window.FungerMobilePerf) {
          const cur = window.FungerMobilePerf.getConfig().lightInterval;
          const next = cur >= 3 ? 1 : cur + 1;
          window.FungerMobilePerf.setLightInterval(next);
          notify(`Lighting interval: ${next}f`);
        }
        render();
      }
      else if (act === "perf-filters") {
        if (window.FungerMobilePerf) notify(`Disable Shaders: ${window.FungerMobilePerf.toggleFilters() ? "ON" : "OFF"}`);
        render();
      }
      else if (act === "perf-fogs") {
        if (window.FungerMobilePerf) notify(`Hide Fog Layer: ${window.FungerMobilePerf.toggleFogs() ? "ON" : "OFF"}`);
        render();
      }
      else if (act === "perf-dpr") {
        if (window.FungerMobilePerf) notify(`1:1 DPR Cap: ${window.FungerMobilePerf.toggleCapDpr() ? "ON" : "OFF"}`);
        render();
      }
      else if (act === "native-debug") {
        if (!inGame()) { notify(t("noSave")); return; }
        STATE.open = false; render(); if (typeof Scene_Debug !== "undefined") SceneManager.push(Scene_Debug);
      }
      else if (act === "unstuck") { unstuckPositionOnly(); render(); }
      else if (act === "clear-interp") { abortInterpreter(); render(); }
      else if (act === "reset-map-ss") {
        if (!onMap()) { notify(t("mapOnly")); return; }
        if (!window.confirm(STATE.lang === "es"
          ? "¿Resetear todos los Self-Switches A-D de este mapa? (Puede revivir jefes o cofres)"
          : "Reset all Self-Switches A-D on this map? (May respawn bosses or chests)")) return;
        const mid = $gameMap.mapId();
        const prev = [];
        $gameMap.events().forEach((ev) => {
          if (!ev) return;
          ["A", "B", "C", "D"].forEach((ch) => {
            const key = [mid, ev.eventId(), ch];
            const val = $gameSelfSwitches.value(key);
            if (val) prev.push([key, val]);
            $gameSelfSwitches.setValue(key, false);
          });
        });
        pushUndo({ label: `Reset Map #${mid} SS`, selfSwitches: prev });
        notify("Map self-switches reset!");
        render();
      }
      else if (act === "ev-erase") {
        if (!onMap()) return;
        const ev = $gameMap.event(Number(btn.dataset.ev));
        if (ev) { ev.erase(); notify(`Erased EV #${btn.dataset.ev}`); }
        render();
      }
      else if (act === "run-ce") {
        if (!onMap()) { notify(t("mapOnly")); return; }
        STATE.open = false; render();
        $gameTemp.reserveCommonEvent(Number(btn.dataset.id));
        notify(`Queued CE #${btn.dataset.id}`);
      }
      else if (act === "win-battle") {
        if (!inBattle()) { notify(t("battleOnly")); return; }
        if (typeof BattleManager !== "undefined" && BattleManager._phase === "battleEnd") {
          notify("Battle already ending"); return;
        }
        const troop = $gameTroop.troop ? $gameTroop.troop() : null;
        if (troop && Array.isArray(troop.pages) && troop.pages.length > 0) {
          if (!window.confirm(STATE.lang === "es"
            ? "Este combate tiene eventos/fases con script. ¿Forzar victoria igual?"
            : "This troop has scripted event pages. Force win anyway?")) return;
        }
        const alive = $gameTroop.aliveMembers();
        alive.forEach((enemy) => {
          if (enemy && !enemy.isDead()) { enemy.setHp(0); enemy.die(); enemy.refresh(); }
        });
        if (typeof BattleManager !== "undefined" && BattleManager.checkBattleEnd) BattleManager.checkBattleEnd();
        STATE.open = false; render();
        notify(STATE.lang === "es" ? `Combate ganado (${alive.length})` : `Defeated ${alive.length} enemy(ies)`);
      }
      else if (act === "flee-battle") {
        if (!inBattle()) { notify(t("battleOnly")); return; }
        STATE.open = false; render();
        if (typeof BattleManager !== "undefined") {
          if (typeof BattleManager.processAbort === "function") BattleManager.processAbort();
          else if (typeof BattleManager.abort === "function") BattleManager.abort();
        }
        notify(STATE.lang === "es" ? "Combate abortado" : "Battle aborted");
      }
      else if (act === "snapshot") {
        const snap = buildSnapshot();
        let copied = false;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          try {
            navigator.clipboard.writeText(snap)
              .then(() => notify("Snapshot JSON copied!"))
              .catch(() => window.prompt("Copy JSON:", snap));
            copied = true;
          } catch (_) {}
        }
        if (!copied) window.prompt("Copy JSON:", snap);
      }
      else if (act === "ov-events") { STATE.overlayEvents = !STATE.overlayEvents; notify(`Triggers overlay ${STATE.overlayEvents ? "ON" : "OFF"}`); render(); }
      else if (act === "ov-pass") { STATE.overlayPass = !STATE.overlayPass; notify(`Passability grid ${STATE.overlayPass ? "ON" : "OFF"}`); render(); }
      else if (act === "ov-labels") { STATE.overlayLabels = !STATE.overlayLabels; render(); }
      else if (act === "quick-bar") { STATE.showQuickBar = !STATE.showQuickBar; savePrefs(); render(); }
      else if (act === "world-mode") { STATE.worldMode = btn.dataset.mode; render(); }
      else if (act === "all-souls") {
        if (profile.id !== "termina" || !inGame()) return;
        const allSw = profile.contestantSoulSwitches.concat(profile.specialSoulSwitches || []);
        if (!window.confirm(STATE.lang === "es"
          ? `¿Activar las ${profile.contestantSoulSwitches.length} almas de concursantes (incl. Tanaka #738 y Pav #739) + almas antiguas/Tormented One? (Incluye Undo)`
          : `Enable all ${profile.contestantSoulSwitches.length} contestant souls (incl. Tanaka #738 & Pav #739) + Ancient/Tormented souls? (Undo saved)`)) return;
        const prev = allSw.map((s) => [s.id, $gameSwitches.value(s.id)]);
        pushUndo({ label: "All Contestant & Special Souls", switches: prev });
        allSw.forEach((s) => $gameSwitches.setValue(s.id, true));
        const prevItems = [];
        [126, 127, 128, 129, 130].forEach((id) => {
          if ($dataItems[id] && !$gameParty.hasItem($dataItems[id])) {
            $gameParty.gainItem($dataItems[id], 1);
            prevItems.push([$dataItems[id], -1]);
          }
        });
        if (prevItems.length && STATE.undoStack.length) STATE.undoStack[STATE.undoStack.length - 1].items = prevItems;
        notify(STATE.lang === "es" ? "¡14 almas (incl. Tanaka/Pav) + Almas Antiguas ON!" : "All 14 contestant souls (incl. Tanaka/Pav) + Ancient souls ON!");
        render();
      }
      else if (act === "unlock-tormented") {
        if (profile.id !== "termina" || !inGame()) return;
        const tSw = [1064, 1141, 1147, 1151, 1183, 1977, 2023, 2024, 2025];
        const prevSw = tSw.map((id) => [id, $gameSwitches.value(id)]);
        const prevItems = [];
        pushUndo({ label: "Unlock Tormented One / Chambara", switches: prevSw });
        tSw.forEach((id) => $gameSwitches.setValue(id, true));
        if ($dataItems[129] && !$gameParty.hasItem($dataItems[129])) {
          $gameParty.gainItem($dataItems[129], 1);
          prevItems.push([$dataItems[129], -1]);
        }
        if (prevItems.length && STATE.undoStack.length) STATE.undoStack[STATE.undoStack.length - 1].items = prevItems;
        notify(STATE.lang === "es" ? "¡Tormented One / Chambara (SW 1151 + nodo Hexen) desbloqueado!" : "Tormented One / Chambara (SW 1151 + Hexen node) unlocked!");
        render();
      }
      else if (act === "max-gods") {
        if (!inGame() || !profile.godAffinityVars.length) return;
        const prev = profile.godAffinityVars.map((g) => [g.id, $gameVariables.value(g.id)]);
        pushUndo({ label: "Max God Affinities", vars: prev });
        profile.godAffinityVars.forEach((g) => $gameVariables.setValue(g.id, g.max));
        notify(STATE.lang === "es" ? "Afinidades al tope seguro (2–3)" : "God affinities set to safe cap (2–3)!");
        render();
      }
      else if (act === "all-bibles") {
        if (profile.id !== "termina" || !inGame()) return;
        const prevSw = [];
        const prevItems = [];
        profile.skinBibleSwitches.forEach((b) => {
          prevSw.push([b.id, $gameSwitches.value(b.id)]);
          $gameSwitches.setValue(b.id, true);
          if (b.itemId && $dataItems[b.itemId] && !$gameParty.hasItem($dataItems[b.itemId])) {
            $gameParty.gainItem($dataItems[b.itemId], 1);
            prevItems.push([$dataItems[b.itemId], -1]);
          }
        });
        pushUndo({ label: "All Skin Bibles", switches: prevSw, items: prevItems });
        notify(STATE.lang === "es" ? "¡6 Skin Bibles desbloqueadas!" : "All 6 Skin Bibles unlocked!");
        render();
      }
      else if (act === "unlock-ngplus") {
        if (profile.id !== "termina" || !inGame()) return;
        const ids = [1428, 1429, 1430, 1431, 1432, 1433, 1434, 1435, 1436, 1437, 1438, 1439, 1440];
        const prev = ids.map((id) => [id, $gameSwitches.value(id)]);
        pushUndo({ label: "Unlock NG+ Endings", switches: prev });
        ids.forEach((id) => {
          $gameSwitches.setValue(id, true);
          if (typeof $gameSwitches.processMetaChange === "function") {
            try { $gameSwitches.processMetaChange(id, true, true); } catch (_) {}
          }
        });
        if (typeof ConfigManager !== "undefined") {
          try {
            if (typeof ConfigManager.loadMetaSwitchesVariables === "function") {
              const globalMeta = ConfigManager.loadMetaSwitchesVariables(0);
              if (globalMeta && globalMeta.switches) {
                ids.forEach((id) => { globalMeta.switches[id] = true; });
              }
            }
            if (typeof ConfigManager.save === "function") ConfigManager.save();
          } catch (_) {}
        }
        notify(STATE.lang === "es" ? "¡NG+ Global Meta persistido (A/B/C + 8 PJs)!" : "All NG+ Global Meta Endings persisted!");
        render();
      }
      else if (act === "fix-chains") {
        if (profile.id !== "termina" || !inGame()) return;
        const chainSw = [1064, 1147, 1151, 1183, 1977, 2023, 2024, 2025, 2026];
        const prevSw = chainSw.map((id) => [id, $gameSwitches.value(id)]);
        pushUndo({ label: "Fix Chains of Torment", switches: prevSw });
        chainSw.forEach((id) => $gameSwitches.setValue(id, true));
        const targets = STATE.skillAllParty ? $gameParty.members() : [$gameParty.leader()];
        targets.forEach((a) => {
          if (a && typeof a.learnSkill === "function") a.learnSkill(799);
        });
        notify(STATE.lang === "es"
          ? "¡Chains of Torment (#799) + Chambara (1151/2023-2026) activados!"
          : "Learned Chains of Torment (#799) + Chambara Hexen flags (1151/2023-2026) ON!");
        render();
      }
      else if (act === "play-ending") {
        if (profile.id !== "termina" || !onMap()) { notify(t("mapOnly")); return; }
        const kind = btn.dataset.end;
        const prevVars = [[1814, $gameVariables.value(1814)], [1388, $gameVariables.value(1388)], [1389, $gameVariables.value(1389)]];
        pushUndo({ label: `Ending ${kind}`, vars: prevVars });
        $gameVariables.setValue(1814, kind === "A" ? 1 : 0);
        $gameVariables.setValue(1388, kind === "B" ? 1 : 0);
        $gameVariables.setValue(1389, kind === "C" ? 1 : 0);
        notify(`Launching Ending ${kind} cutscene...`);
        safeWarpToMap(154, 8, 8);
      }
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
        if (next && itemId && $dataItems[itemId] && !$gameParty.hasItem($dataItems[itemId])) {
          $gameParty.gainItem($dataItems[itemId], 1);
        }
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
        if (!onMap()) { notify(t("mapOnly")); return; }
        safeWarpToMap($gameMap.mapId(), Number(btn.dataset.x), Number(btn.dataset.y));
      }
      else if (act === "goto-map") {
        const mapId = Number(btn.dataset.id);
        const px = btn.dataset.x !== undefined ? Number(btn.dataset.x) : undefined;
        const py = btn.dataset.y !== undefined ? Number(btn.dataset.y) : undefined;
        safeWarpToMap(mapId, px, py);
      }
      else if (act === "item-cat") { STATE.itemCat = btn.dataset.cat; render(); }
      else if (act === "add-item") {
        const item = $dataItems[Number(btn.dataset.id)];
        if (item) {
          const qty = Number(btn.dataset.qty || 1);
          $gameParty.gainItem(item, qty);
          notify(`+${qty} ${item.name}`);
        }
        render();
      }
      else if (act === "spawn") {
        const db = btn.dataset.cat === "weapon" ? $dataWeapons : (btn.dataset.cat === "armor" ? $dataArmors : $dataItems);
        const entry = Array.isArray(db) ? db[Number(btn.dataset.id)] : null;
        if (entry) {
          const qty = Number(btn.dataset.qty || 1);
          $gameParty.gainItem(entry, qty);
          notify(`+${qty} ${entry.name}`);
        }
        render();
      }
      else if (act === "kit") {
        const prevItems = [];
        if (profile.utilityKit.length) {
          profile.utilityKit.forEach(([id, qty]) => {
            if ($dataItems[id]) { $gameParty.gainItem($dataItems[id], qty); prevItems.push([$dataItems[id], -qty]); }
          });
        } else if (profile.utilityKitMatchers) {
          profile.utilityKitMatchers.forEach((m) => {
            const id = findItemIdByRegex(m.pattern);
            if (id && $dataItems[id]) { $gameParty.gainItem($dataItems[id], m.qty); prevItems.push([$dataItems[id], -m.qty]); }
          });
        }
        if (prevItems.length) pushUndo({ label: "Utility Kit", items: prevItems });
        notify(`Safe Utility Kit (${profile.shortName}) added (${prevItems.length} types)!`);
        render();
      }
    } catch (err) {
      notify("Err: " + (err && err.message ? err.message : err));
    }
  }

  //===========================================================================
  // UI Mount (Single Pointer Events Pipeline + Orientation Clamping)
  //===========================================================================
  function clampFabPosition(fab) {
    const vw = window.innerWidth || 640;
    const vh = window.innerHeight || 360;
    STATE.fabRight = Math.max(4, Math.min(Math.max(4, vw - 52), STATE.fabRight));
    STATE.fabTop = Math.max(4, Math.min(Math.max(4, vh - 52), STATE.fabTop));
    if (fab) {
      fab.style.right = STATE.fabRight + "px";
      fab.style.top = STATE.fabTop + "px";
    }
  }

  function mountUI() {
    if (document.getElementById("tad-fab")) return;
    injectStyles();

    const fab = document.createElement("div");
    fab.id = "tad-fab";
    fab.textContent = BTN_LABEL;
    clampFabPosition(fab);
    if (!START_VISIBLE) fab.style.display = "none";

    let dragStart = null;
    let moved = false;

    function beginDrag(cx, cy) {
      dragStart = { x: cx, y: cy, r: STATE.fabRight, t: STATE.fabTop };
      moved = false;
    }

    function moveDrag(cx, cy) {
      if (!dragStart) return;
      const dx = cx - dragStart.x;
      const dy = cy - dragStart.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
      if (moved) {
        STATE.fabRight = dragStart.r - dx;
        STATE.fabTop = dragStart.t + dy;
        clampFabPosition(fab);
      }
    }

    function endDrag(cancelled) {
      if (dragStart && !cancelled) {
        if (!moved) { STATE.open = !STATE.open; render(); }
        else savePrefs();
      }
      dragStart = null;
    }

    if (typeof window.PointerEvent !== "undefined") {
      fab.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        try { fab.setPointerCapture(e.pointerId); } catch (_) {}
        beginDrag(e.clientX, e.clientY);
      });
      fab.addEventListener("pointermove", (e) => {
        if (!dragStart) return;
        e.stopPropagation();
        moveDrag(e.clientX, e.clientY);
      });
      fab.addEventListener("pointerup", (e) => { e.stopPropagation(); endDrag(false); });
      fab.addEventListener("pointercancel", (e) => { e.stopPropagation(); endDrag(true); });
    } else {
      fab.addEventListener("touchstart", (e) => {
        e.stopPropagation();
        const t0 = e.touches && e.touches[0];
        if (t0) beginDrag(t0.clientX, t0.clientY);
      }, { passive: true });
      fab.addEventListener("touchmove", (e) => {
        if (!dragStart) return;
        e.stopPropagation();
        const t0 = e.touches && e.touches[0];
        if (t0) moveDrag(t0.clientX, t0.clientY);
      }, { passive: true });
      fab.addEventListener("touchend", (e) => { e.stopPropagation(); endDrag(false); }, { passive: true });
      fab.addEventListener("touchcancel", (e) => { e.stopPropagation(); endDrag(true); }, { passive: true });
    }

    window.addEventListener("resize", () => {
      clampFabPosition(fab);
      STATE._ovKey = "";
      drawLiveOverlay(true);
    });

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
        <div id="tad-title">Admin Debug <span id="tad-badge" class="tad-chip">v${VERSION}</span></div>
        <div class="tad-hdr-btns">
          <button id="tad-lang" class="tad-hdr-btn" type="button">EN</button>
          <button id="tad-close" class="tad-hdr-btn" type="button">✕</button>
        </div>
      </div>
      <div id="tad-tabs">
        <button class="tad-tab" data-tab="status">Status</button>
        <button class="tad-tab" data-tab="overlay">Overlay / Fix</button>
        <button class="tad-tab" data-tab="world">World</button>
        <button class="tad-tab" data-tab="hexen">Hexen / Skills</button>
        <button class="tad-tab" data-tab="maps">Maps / Events</button>
        <button class="tad-tab" data-tab="items">Items / Kit</button>
      </div>
      <div id="tad-body"></div>
    `;
    ["touchstart", "touchmove", "touchend", "mousedown", "mouseup", "pointerdown", "click", "keydown", "keyup", "keypress"].forEach((ev) => {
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
    version: VERSION,
    detectProfile: () => detectGameProfile().id,
    open() { STATE.open = true; render(); },
    close() { STATE.open = false; render(); },
    toggle() { STATE.open = !STATE.open; render(); },
    showButton(v) { const fab = document.getElementById("tad-fab"); if (fab) fab.style.display = v ? "" : "none"; },
    toggleTriggersOverlay() { STATE.overlayEvents = !STATE.overlayEvents; syncQuickBar(); drawLiveOverlay(true); },
    togglePassabilityOverlay() { STATE.overlayPass = !STATE.overlayPass; syncQuickBar(); drawLiveOverlay(true); },
    unstuck: unstuckPositionOnly,
    undo: applyUndo,
    snapshot: buildSnapshot,
  };

  if (document.body) mountUI();
  else window.addEventListener("DOMContentLoaded", mountUI);
})();
