//=============================================================================
// FungerMobilePerf.js — Thin Mobile WebGL & Lighting Performance Shield (v1.0.0)
// For Fear & Hunger 1 & Fear & Hunger 2: Termina (Android / RPG Maker MV)
// License: MIT (community plugin; zero copyrighted assets, zero save mutation)
//=============================================================================
/*:
 * @plugindesc v1.0.0 Thin Android WebView performance & WebGL stability layer (PIXI DPR cap 1:1, TerraxLighting frame-gate, FilterController & VE_FogAndOverlay mobile throttle/toggle, webglcontextlost recovery).
 * @author Punkito (blackmetalhans) — Community Mod
 *
 * @param LightSkipFrames
 * @text Lighting Skip Interval
 * @type number
 * @min 1
 * @max 6
 * @desc Recompute TerraxLighting Lightmask every N visual frames (1 = default, 2 = 30Hz mask update).
 * @default 2
 *
 * @param ThrottleFilters
 * @text Throttle Heavy Shaders
 * @type boolean
 * @desc Allows toggling FilterController shaders off or throttling updates on mobile WebView.
 * @default false
 *
 * @param DisableFogOverlay
 * @text Reduce Fog Layers
 * @type boolean
 * @desc Hides/pauses extra VE_FogAndOverlay tiling layers when performance mode is enabled.
 * @default false
 *
 * @param CapPixiResolution
 * @text Cap Canvas 1:1 Resolution
 * @type boolean
 * @desc Forces PIXI.settings.RESOLUTION = 1 and clamps renderer resolution on high-DPR phones.
 * @default true
 *
 * @help
 * Lightweight non-destructive runtime optimization layer for RPG Maker MV
 * Android ports (Fear & Hunger 1 & 2: Termina).
 * Exposes `window.FungerMobilePerf` so TerminaAdminDebug.js can toggle options
 * live from the Overlay / Fix tab and persist preferences in localStorage.
 */

(function () {
  "use strict";

  const PLUGIN_NAME = "FungerMobilePerf";
  const VERSION = "1.0.0";
  const PREFS_KEY = "funger_mobile_perf_v1";

  const params = (typeof PluginManager !== "undefined" && PluginManager.parameters)
    ? PluginManager.parameters(PLUGIN_NAME)
    : {};

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return {};
      const obj = JSON.parse(raw);
      return (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : {};
    } catch (_) {
      return {};
    }
  }

  const saved = loadPrefs();
  const CFG = {
    lightInterval: clampInt(saved.lightInterval != null ? saved.lightInterval : (params.LightSkipFrames || 2), 1, 6),
    disableFilters: saved.disableFilters != null ? Boolean(saved.disableFilters) : (String(params.ThrottleFilters || "false") === "true"),
    disableFogs: saved.disableFogs != null ? Boolean(saved.disableFogs) : (String(params.DisableFogOverlay || "false") === "true"),
    capDpr: saved.capDpr != null ? Boolean(saved.capDpr) : (String(params.CapPixiResolution || "true") !== "false"),
  };

  function clampInt(val, min, max) {
    const n = parseInt(val, 10);
    if (Number.isNaN(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        lightInterval: CFG.lightInterval,
        disableFilters: CFG.disableFilters,
        disableFogs: CFG.disableFogs,
        capDpr: CFG.capDpr,
      }));
    } catch (_) {}
  }

  // ---------------------------------------------------------------------------
  // 1. High-DPR VRAM Bloat Guard (1:1 Logical Canvas on Mobile WebView)
  // ---------------------------------------------------------------------------
  function applyResolutionCap() {
    if (!CFG.capDpr) return;
    try {
      if (typeof PIXI !== "undefined" && PIXI.settings) {
        PIXI.settings.RESOLUTION = 1;
      }
      if (typeof Graphics !== "undefined" && Graphics._renderer) {
        if (Graphics._renderer.resolution !== 1) {
          Graphics._renderer.resolution = 1;
          if (typeof Graphics._updateRenderer === "function") Graphics._updateRenderer();
        }
      }
    } catch (_) {}
  }

  applyResolutionCap();

  if (typeof Graphics !== "undefined") {
    const _Graphics_createRenderer = Graphics._createRenderer;
    if (typeof _Graphics_createRenderer === "function") {
      Graphics._createRenderer = function () {
        applyResolutionCap();
        _Graphics_createRenderer.call(this);
        applyResolutionCap();
      };
    }

    // Bind WebGL context loss/restore recovery hooks cleanly once canvas exists
    const _Graphics_createCanvas = Graphics._createCanvas;
    if (typeof _Graphics_createCanvas === "function") {
      Graphics._createCanvas = function () {
        _Graphics_createCanvas.call(this);
        bindWebGlRecovery(this._canvas);
      };
    }
    if (Graphics._canvas) bindWebGlRecovery(Graphics._canvas);
  }

  function bindWebGlRecovery(canvas) {
    if (!canvas || canvas._fungerWebGlBound) return;
    canvas._fungerWebGlBound = true;
    canvas.addEventListener("webglcontextlost", function (ev) {
      if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
      CFG._contextLostCount = (CFG._contextLostCount || 0) + 1;
    }, false);
    canvas.addEventListener("webglcontextrestored", function () {
      applyResolutionCap();
      try {
        if (typeof SceneManager !== "undefined" && SceneManager._scene && SceneManager._scene._spriteset) {
          const ss = SceneManager._scene._spriteset;
          if (ss._lightmask && typeof ss._lightmask._updateMask === "function") {
            ss._lightmask._lastMaskFrame = -1;
            ss._lightmask._updateMask();
          }
        }
      } catch (_) {}
    }, false);
  }

  // ---------------------------------------------------------------------------
  // 2. TerraxLighting Frame-Gate & Duplicate Update Suppressor
  // ---------------------------------------------------------------------------
  // Prevents multiple _updateMask passes within the same Graphics.frameCount
  // and honors lightInterval (1 = every frame, 2 = 30Hz mask update, etc.).
  // Forces immediate refresh whenever mapId changes or light switches toggle.
  if (typeof Lightmask !== "undefined" && Lightmask.prototype) {
    const _Lightmask_update = Lightmask.prototype.update;
    if (typeof _Lightmask_update === "function") {
      Lightmask.prototype.update = function () {
        const interval = CFG.lightInterval;
        if (interval <= 1) {
          // Even at interval 1, skip duplicate calls on the exact same frame
          const fc = (typeof Graphics !== "undefined" && Graphics.frameCount) || 0;
          const mapId = (typeof $gameMap !== "undefined" && $gameMap) ? $gameMap.mapId() : 0;
          if (this._lastMaskFrame === fc && this._lastMaskMapId === mapId) return;
          this._lastMaskFrame = fc;
          this._lastMaskMapId = mapId;
          _Lightmask_update.call(this);
          return;
        }
        const fc = (typeof Graphics !== "undefined" && Graphics.frameCount) || 0;
        const mapId = (typeof $gameMap !== "undefined" && $gameMap) ? $gameMap.mapId() : 0;
        if (this._lastMaskMapId !== mapId || this._lastMaskFrame === undefined || (fc - this._lastMaskFrame) >= interval || fc < this._lastMaskFrame) {
          this._lastMaskFrame = fc;
          this._lastMaskMapId = mapId;
          _Lightmask_update.call(this);
        }
      };
    }
  }

  // ---------------------------------------------------------------------------
  // 3. FilterController Mobile Shader Guard (Tsukimi FilterController.js)
  // ---------------------------------------------------------------------------
  function syncFilterControllerState() {
    try {
      if (typeof Filter_Controller !== "undefined") {
        if (CFG._origFilterEnabledAll === undefined) {
          CFG._origFilterEnabledAll = Filter_Controller.enabledAll !== undefined ? Filter_Controller.enabledAll : true;
        }
        Filter_Controller.enabledAll = CFG.disableFilters ? false : CFG._origFilterEnabledAll;
      }
    } catch (_) {}
  }

  if (typeof Scene_Map !== "undefined" && Scene_Map.prototype && typeof Scene_Map.prototype.updateTKMfilters === "function") {
    const _Scene_Map_updateTKMfilters = Scene_Map.prototype.updateTKMfilters;
    Scene_Map.prototype.updateTKMfilters = function () {
      syncFilterControllerState();
      if (CFG.disableFilters && this._TKMFilters && this._TKMFilters.size === 0) return;
      _Scene_Map_updateTKMfilters.call(this);
    };
  }
  if (typeof Scene_Battle !== "undefined" && Scene_Battle.prototype && typeof Scene_Battle.prototype.updateTKMfilters === "function") {
    const _Scene_Battle_updateTKMfilters = Scene_Battle.prototype.updateTKMfilters;
    Scene_Battle.prototype.updateTKMfilters = function () {
      syncFilterControllerState();
      if (CFG.disableFilters && this._TKMFilters && this._TKMFilters.size === 0) return;
      _Scene_Battle_updateTKMfilters.call(this);
    };
  }

  // ---------------------------------------------------------------------------
  // 4. VE_FogAndOverlay Layer Reducer (VictorEngine)
  // ---------------------------------------------------------------------------
  function applyFogVisibility(spriteset) {
    if (!spriteset || !spriteset._fogEffects) return;
    const hide = CFG.disableFogs;
    const effects = spriteset._fogEffects;
    for (const k in effects) {
      if (Object.prototype.hasOwnProperty.call(effects, k) && effects[k]) {
        effects[k].visible = !hide;
      }
    }
  }

  if (typeof Spriteset_Map !== "undefined" && Spriteset_Map.prototype && typeof Spriteset_Map.prototype.update === "function") {
    const _Spriteset_Map_update_perf = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function () {
      _Spriteset_Map_update_perf.call(this);
      if (this._fogEffects) applyFogVisibility(this);
    };
  }
  if (typeof Spriteset_Battle !== "undefined" && Spriteset_Battle.prototype && typeof Spriteset_Battle.prototype.update === "function") {
    const _Spriteset_Battle_update_perf = Spriteset_Battle.prototype.update;
    Spriteset_Battle.prototype.update = function () {
      _Spriteset_Battle_update_perf.call(this);
      if (this._fogEffects) applyFogVisibility(this);
    };
  }

  // ---------------------------------------------------------------------------
  // Public Control API
  // ---------------------------------------------------------------------------
  window.FungerMobilePerf = {
    version: VERSION,
    getConfig() {
      return {
        lightInterval: CFG.lightInterval,
        disableFilters: CFG.disableFilters,
        disableFogs: CFG.disableFogs,
        capDpr: CFG.capDpr,
        contextLostCount: CFG._contextLostCount || 0,
      };
    },
    setLightInterval(n) {
      CFG.lightInterval = clampInt(n, 1, 6);
      savePrefs();
      return CFG.lightInterval;
    },
    toggleFilters(force) {
      CFG.disableFilters = typeof force === "boolean" ? force : !CFG.disableFilters;
      syncFilterControllerState();
      savePrefs();
      return CFG.disableFilters;
    },
    toggleFogs(force) {
      CFG.disableFogs = typeof force === "boolean" ? force : !CFG.disableFogs;
      if (typeof SceneManager !== "undefined" && SceneManager._scene && SceneManager._scene._spriteset) {
        applyFogVisibility(SceneManager._scene._spriteset);
      }
      savePrefs();
      return CFG.disableFogs;
    },
    toggleCapDpr(force) {
      CFG.capDpr = typeof force === "boolean" ? force : !CFG.capDpr;
      applyResolutionCap();
      savePrefs();
      return CFG.capDpr;
    },
  };
})();
