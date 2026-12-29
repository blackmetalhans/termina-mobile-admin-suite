//=============================================================================
// TerminaAdminDebug.js — Community Mobile Admin & Debug Suite (v1.0.0)
// For Fear & Hunger 2: Termina (Android / RPG Maker MV)
// License: MIT (community plugin; contains zero copyrighted game assets)
// Compatible with ABYSS_GrimoireMenu.js, TY_FnHHexenMenu.js & TY_ModLoader.js
//=============================================================================
/*:
 * @plugindesc v1.0.0 Touch-friendly floating Admin/Debug panel for Android (Ending A, Switches, Variables, Hexen, Maps, Items).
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
 * Adds a draggable, touch-friendly floating button to the top-right corner.
 * Works entirely by touch — no F9 key required on Android.
 *
 * Tabs:
 *  - Status : Full Heal, God Mode, No-Clip, Speed (1x-3x), Save Anywhere, Teleport CE, Hexen Jump
 *  - World  : God Affinities (vars 261-266), Skin Bibles (sw 1421-1426), Portals, Live Switch/Variable Search
 *  - Hexen  : Soul Stones, Live Skill Search & Learn (including missing Rher/god/cut skills)
 *  - Maps   : Current Map Events Inspector + Self-Switches (A-D) + All Maps Warp Search
 *  - Items  : Safe Utility Kit + Live Item / Weapon / Armor Spawner
 *
 * Tip: Toggle button visibility from DevTools console via `window.TerminaAdmin.toggle()`.
 */

(function () {
  "use strict";

  const PLUGIN_NAME = "TerminaAdminDebug";
  const params = (typeof PluginManager !== "undefined" && PluginManager.parameters)
    ? PluginManager.parameters(PLUGIN_NAME)
    : {};
  const BTN_LABEL = String(params.ButtonLabel || "⚙");
  const START_VISIBLE = String(params.StartVisible || "true") !== "false";

  const STATE = {
    open: false,
    tab: "status",
    godMode: false,
    noClip: false,
    speedLevel: 0, // 0=normal, 1=fast, 2=turbo
    worldMode: "sw", // "sw" | "var"
    worldQuery: "",
    skillQuery: "",
    skillAllParty: false,
    mapQuery: "",
    itemCat: "item", // "item" | "weapon" | "armor"
    itemQuery: "",
    toast: "",
    toastTimer: 0,
  };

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
    [7, 30],    // Matches
    [20, 15],   // Small key
    [40, 20],   // Book of enlightenment
    [52, 20],   // White vial
    [58, 15],   // Pep pills
    [59, 30],   // Lucky coin
    [116, 50],  // Soul stone
    [135, 20],  // Mixed herbs (G+R)
    [140, 2],   // Bonesaw
    [204, 100], // Shilling
    [207, 20],  // Chalk
    [290, 1],   // Sewer winch
    [358, 15],  // Purifying talisman
  ];

  function inGame() {
    return typeof $gameParty !== "undefined" &&
      $gameParty &&
      typeof $gameMap !== "undefined" &&
      $gameMap &&
      typeof $dataSystem !== "undefined" &&
      $dataSystem &&
      typeof $gameSwitches !== "undefined" &&
      $gameSwitches &&
      typeof $gameVariables !== "undefined" &&
      $gameVariables;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function notify(msg) {
    STATE.toast = msg;
    const el = document.getElementById("tad-toast");
    if (el) {
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(STATE.toastTimer);
      STATE.toastTimer = setTimeout(() => el.classList.remove("show"), 1800);
    }
  }

  function healParty() {
    if (!inGame()) return;
    $gameParty.members().forEach((actor) => {
      if (!actor) return;
      actor.recoverAll();
      actor.setHp(actor.mhp);
      actor.setMp(actor.mmp);
    });
    // Hunger / sanity safety variables vary by build; clear common debuff states cautiously
    notify("Party healed (HP/MP/States)");
  }

  function applySpeedAndNoClip() {
    if (!inGame() || !$gamePlayer) return;
    $gamePlayer.setThrough(STATE.noClip);
    const speed = STATE.speedLevel === 2 ? 6 : (STATE.speedLevel === 1 ? 5 : 4);
    $gamePlayer.setMoveSpeed(speed);
  }

  // Keep God Mode / No-Clip active cleanly on map ticks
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
    };
  }

  function injectStyles() {
    if (document.getElementById("tad-styles")) return;
    const style = document.createElement("style");
    style.id = "tad-styles";
    style.textContent = `
      #tad-fab {
        position: fixed;
        top: 12px;
        right: 12px;
        z-index: 99998;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        border: 1.5px solid #c9a961;
        background: rgba(16, 12, 22, 0.86);
        color: #f3ead2;
        font-size: 22px;
        line-height: 46px;
        text-align: center;
        box-shadow: 0 4px 16px rgba(0,0,0,0.65);
        user-select: none;
        touch-action: none;
        cursor: pointer;
        font-family: 'Segoe UI', Roboto, Arial, sans-serif;
      }
      #tad-fab:active { transform: scale(0.94); background: rgba(139,30,36,0.92); }
      #tad-panel {
        position: fixed;
        inset: 10px;
        z-index: 99999;
        display: none;
        flex-direction: column;
        background: rgba(11, 9, 15, 0.96);
        border: 1.5px solid #c9a961;
        border-radius: 10px;
        color: #efe7d2;
        font-family: 'Segoe UI', Roboto, Arial, sans-serif;
        font-size: 14px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.85);
        overflow: hidden;
        touch-action: manipulation;
      }
      #tad-panel.open { display: flex; }
      #tad-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 14px;
        background: linear-gradient(90deg, #1b1117, #110d18);
        border-bottom: 1px solid rgba(201,169,97,0.4);
      }
      #tad-title {
        font-family: Georgia, serif;
        font-weight: 700;
        font-size: 16px;
        letter-spacing: 1px;
        color: #f3ead2;
      }
      #tad-title span { color: #c9a961; font-size: 12px; font-weight: 400; margin-left: 8px; }
      #tad-close {
        width: 40px; height: 40px; border-radius: 6px;
        border: 1px solid #8b1e24; background: #261216; color: #f3ead2;
        font-size: 18px; cursor: pointer;
      }
      #tad-tabs {
        display: flex; gap: 4px; padding: 6px 8px;
        background: #0d0a12; border-bottom: 1px solid rgba(201,169,97,0.25);
        overflow-x: auto;
      }
      .tad-tab {
        flex: 1 0 auto; min-height: 40px; padding: 0 12px;
        border-radius: 6px; border: 1px solid rgba(201,169,97,0.25);
        background: #17121e; color: #c8bfa8; font-size: 13px; font-weight: 600;
        cursor: pointer;
      }
      .tad-tab.active {
        background: #3d1820; border-color: #c9a961; color: #fff5dc;
      }
      #tad-body {
        flex: 1 1 auto; overflow-y: auto; padding: 12px;
        -webkit-overflow-scrolling: touch;
      }
      .tad-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px;
        margin-bottom: 12px;
      }
      .tad-btn {
        min-height: 44px; padding: 8px 12px; border-radius: 7px;
        border: 1px solid rgba(201,169,97,0.45); background: #1d1626;
        color: #f3ead2; font-size: 13px; font-weight: 600; cursor: pointer;
        text-align: center;
      }
      .tad-btn:active { background: #4a1e26; }
      .tad-btn.on { background: #26422d; border-color: #6bc97d; color: #eaffef; }
      .tad-btn.warn { background: #3b171b; border-color: #d45b63; }
      .tad-btn.sm { min-height: 36px; padding: 4px 10px; font-size: 12px; }
      .tad-section {
        margin: 12px 0 6px; padding-bottom: 4px;
        border-bottom: 1px solid rgba(201,169,97,0.25);
        color: #c9a961; font-size: 12px; font-weight: 700;
        text-transform: uppercase; letter-spacing: 1.2px;
      }
      .tad-search {
        width: 100%; box-sizing: border-box; min-height: 42px;
        padding: 8px 12px; margin-bottom: 8px; border-radius: 6px;
        border: 1px solid rgba(201,169,97,0.45); background: #181320;
        color: #f3ead2; font-size: 14px;
      }
      .tad-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 8px 10px; margin-bottom: 6px; border-radius: 6px;
        background: rgba(28, 22, 36, 0.9); border: 1px solid rgba(201,169,97,0.18);
      }
      .tad-row-info { flex: 1 1 auto; min-width: 0; }
      .tad-row-name { font-size: 13px; color: #f3ead2; word-break: break-word; }
      .tad-row-meta { font-size: 11px; color: #9c92a8; margin-top: 2px; }
      .tad-row-actions { display: flex; gap: 4px; flex-shrink: 0; align-items: center; }
      #tad-toast {
        position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%);
        z-index: 100000; padding: 8px 16px; border-radius: 999px;
        background: rgba(20, 14, 24, 0.95); border: 1px solid #c9a961;
        color: #f3ead2; font-size: 13px; opacity: 0; pointer-events: none;
        transition: opacity 0.18s ease;
        font-family: 'Segoe UI', Roboto, Arial, sans-serif;
      }
      #tad-toast.show { opacity: 1; }
      .tad-note { font-size: 12px; color: #a79db5; margin: 6px 0 10px; line-height: 1.4; }
    `;
    document.head.appendChild(style);
  }

  function renderStatus(body) {
    const mapInfo = inGame() && $dataMapInfos && $dataMapInfos[$gameMap.mapId()]
      ? `${$dataMapInfos[$gameMap.mapId()].name} (ID ${$gameMap.mapId()})`
      : `Map ${inGame() ? $gameMap.mapId() : "?"}`;
    const pos = inGame() && $gamePlayer ? `${$gamePlayer.x}, ${$gamePlayer.y}` : "?, ?";

    body.innerHTML = `
      <div class="tad-note">Location: <b>${esc(mapInfo)}</b> • Pos: <b>(${pos})</b> • Version: Community Admin Debug v1.0</div>
      <div class="tad-section">Quick Controls</div>
      <div class="tad-grid">
        <button class="tad-btn" data-act="heal">Full Heal Party</button>
        <button class="tad-btn ${STATE.godMode ? "on" : ""}" data-act="god">God Mode: ${STATE.godMode ? "ON" : "OFF"}</button>
        <button class="tad-btn ${STATE.noClip ? "on" : ""}" data-act="noclip">No-Clip: ${STATE.noClip ? "ON" : "OFF"}</button>
        <button class="tad-btn ${STATE.speedLevel > 0 ? "on" : ""}" data-act="speed">Speed: ${STATE.speedLevel + 1}×</button>
        <button class="tad-btn" data-act="save">Save Anywhere</button>
        <button class="tad-btn" data-act="ce-teleport">Teleport Menu (CE 347)</button>
        <button class="tad-btn" data-act="goto-hexen">Jump to Hexen (Map 31)</button>
        <button class="tad-btn warn" data-act="native-debug">Native Debug (F9)</button>
      </div>
      <div class="tad-section">Party Snapshot</div>
      <div id="tad-party-list"></div>
    `;
    const list = body.querySelector("#tad-party-list");
    if (!inGame()) {
      list.innerHTML = `<div class="tad-note">Start or load a save file to inspect party stats.</div>`;
      return;
    }
    list.innerHTML = $gameParty.members().map((a) => `
      <div class="tad-row">
        <div class="tad-row-info">
          <div class="tad-row-name">${esc(a.name())} <span class="tad-row-meta">(Actor #${a.actorId()})</span></div>
          <div class="tad-row-meta">HP ${a.hp}/${a.mhp} • MP ${a.mp}/${a.mmp} • ATK ${a.atk} • DEF ${a.def} • AGI ${a.agi}</div>
        </div>
        <div class="tad-row-actions">
          <button class="tad-btn sm" data-act="heal-one" data-id="${a.actorId()}">Heal</button>
        </div>
      </div>
    `).join("") || `<div class="tad-note">No party members active.</div>`;
  }

  function renderWorld(body) {
    if (!inGame()) {
      body.innerHTML = `<div class="tad-note">Load a save file to edit switches & variables.</div>`;
      return;
    }
    const godsHtml = GOD_AFFINITY_VARS.map((g) => {
      const val = $gameVariables.value(g.id);
      return `
        <div class="tad-row">
          <div class="tad-row-info">
            <div class="tad-row-name">${esc(g.label)}</div>
            <div class="tad-row-meta">Var #${g.id} = <b>${val}</b></div>
          </div>
          <div class="tad-row-actions">
            <button class="tad-btn sm" data-act="var-add" data-id="${g.id}" data-delta="-1">-1</button>
            <button class="tad-btn sm" data-act="var-add" data-id="${g.id}" data-delta="1">+1</button>
            <button class="tad-btn sm" data-act="var-set" data-id="${g.id}" data-val="3">Max 3</button>
          </div>
        </div>`;
    }).join("");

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

    const searchRows = matches.map((m) => {
      if (isSw) {
        const on = $gameSwitches.value(m.id);
        return `
          <div class="tad-row">
            <div class="tad-row-info">
              <div class="tad-row-name">${esc(m.name)}</div>
              <div class="tad-row-meta">Switch #${m.id}</div>
            </div>
            <div class="tad-row-actions">
              <button class="tad-btn sm ${on ? "on" : ""}" data-act="sw-toggle" data-id="${m.id}">${on ? "ON" : "OFF"}</button>
            </div>
          </div>`;
      }
      const val = $gameVariables.value(m.id);
      return `
        <div class="tad-row">
          <div class="tad-row-info">
            <div class="tad-row-name">${esc(m.name)}</div>
            <div class="tad-row-meta">Variable #${m.id} = <b>${val}</b></div>
          </div>
          <div class="tad-row-actions">
            <button class="tad-btn sm" data-act="var-add" data-id="${m.id}" data-delta="-1">-1</button>
            <button class="tad-btn sm" data-act="var-add" data-id="${m.id}" data-delta="1">+1</button>
            <button class="tad-btn sm" data-act="var-prompt" data-id="${m.id}">Set</button>
          </div>
        </div>`;
    }).join("");

    body.innerHTML = `
      <div class="tad-section">God Affinities (Hexen Circles)</div>
      ${godsHtml}
      <div class="tad-section">Skin Bibles (Item + Draw Switch)</div>
      <div class="tad-grid">${biblesHtml}</div>
      <div class="tad-section">Portal Triggers (Blood Portals)</div>
      <div class="tad-grid">${portalsHtml}</div>
      <div class="tad-section">Live Switch & Variable Inspector (Ending A / Telectroscopes / Moonscorch)</div>
      <div class="tad-grid">
        <button class="tad-btn sm ${isSw ? "on" : ""}" data-act="world-mode" data-mode="sw">Switches (${$dataSystem.switches.length - 1})</button>
        <button class="tad-btn sm ${!isSw ? "on" : ""}" data-act="world-mode" data-mode="var">Variables (${$dataSystem.variables.length - 1})</button>
      </div>
      <input id="tad-world-search" class="tad-search" type="text" placeholder="Search by name or ID (e.g. telectro, logic, rher, ending)..." value="${esc(STATE.worldQuery)}" />
      <div class="tad-note">Showing ${matches.length} result(s) (capped at 60 for fast mobile rendering).</div>
      ${searchRows}
    `;
  }

  function renderHexen(body) {
    if (!inGame()) {
      body.innerHTML = `<div class="tad-note">Load a save file to unlock skills or Soul Stones.</div>`;
      return;
    }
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
    const rows = matches.map((sk) => {
      const known = leader && leader.hasSkill(sk.id);
      return `
        <div class="tad-row">
          <div class="tad-row-info">
            <div class="tad-row-name">${esc(sk.name)} <span class="tad-row-meta">(#${sk.id} • MP ${sk.mpCost || 0})</span></div>
            <div class="tad-row-meta">${esc((sk.description || "").replace(/\n/g, " ").slice(0, 110))}</div>
          </div>
          <div class="tad-row-actions">
            <button class="tad-btn sm ${known ? "on" : ""}" data-act="learn-skill" data-id="${sk.id}">${known ? "Known" : "Learn"}</button>
          </div>
        </div>`;
    }).join("");

    body.innerHTML = `
      <div class="tad-section">Hexen Shortcuts</div>
      <div class="tad-grid">
        <button class="tad-btn" data-act="add-item" data-id="116" data-qty="50">+50 Soul Stones</button>
        <button class="tad-btn" data-act="goto-hexen">Open Hexen (Map 31)</button>
        <button class="tad-btn ${STATE.skillAllParty ? "on" : ""}" data-act="skill-party">Target: ${STATE.skillAllParty ? "All Party" : "Leader"}</button>
      </div>
      <div class="tad-section">Skill Unlocker (Search all ${$dataSkills.length - 1} skills)</div>
      <input id="tad-skill-search" class="tad-search" type="text" placeholder="Search skill (e.g. rher, golden gate, mind read, test)..." value="${esc(STATE.skillQuery)}" />
      <div class="tad-note">Showing ${matches.length} skill(s). Default view lists key god/Hexen magic.</div>
      ${rows}
    `;
  }

  function renderMaps(body) {
    if (!inGame()) {
      body.innerHTML = `<div class="tad-note">Load a save file to inspect maps & events.</div>`;
      return;
    }
    const events = $gameMap.events().filter(Boolean).slice(0, 50);
    const evRows = events.map((ev) => {
      const data = ev.event ? ev.event() : null;
      const name = data ? data.name : `EV${ev.eventId()}`;
      const ss = ["A", "B", "C", "D"].map((ch) => {
        const key = [$gameMap.mapId(), ev.eventId(), ch];
        const on = $gameSelfSwitches.value(key);
        return `<button class="tad-btn sm ${on ? "on" : ""}" data-act="self-sw" data-ev="${ev.eventId()}" data-ch="${ch}">${ch}</button>`;
      }).join("");
      return `
        <div class="tad-row">
          <div class="tad-row-info">
            <div class="tad-row-name">${esc(name)} <span class="tad-row-meta">(#${ev.eventId()} • ${ev.x},${ev.y})</span></div>
          </div>
          <div class="tad-row-actions">
            ${ss}
            <button class="tad-btn sm" data-act="warp-ev" data-x="${ev.x}" data-y="${ev.y}">Go</button>
          </div>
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
    const mapRows = mapMatches.map((m) => `
      <div class="tad-row">
        <div class="tad-row-info">
          <div class="tad-row-name">${esc(m.name || "(unnamed)")}</div>
          <div class="tad-row-meta">Map ID #${m.id}</div>
        </div>
        <div class="tad-row-actions">
          <button class="tad-btn sm" data-act="goto-map" data-id="${m.id}">Warp</button>
        </div>
      </div>
    `).join("");

    body.innerHTML = `
      <div class="tad-section">Warp to Any Map</div>
      <input id="tad-map-search" class="tad-search" type="text" placeholder="Search map (e.g. hexen, bunker, tower, test, lake)..." value="${esc(STATE.mapQuery)}" />
      ${mapRows}
      <div class="tad-section">Current Map Events (Showing ${events.length})</div>
      ${evRows || `<div class="tad-note">No events on current map.</div>`}
    `;
  }

  function renderItems(body) {
    if (!inGame()) {
      body.innerHTML = `<div class="tad-note">Load a save file to spawn items.</div>`;
      return;
    }
    const cat = STATE.itemCat;
    const db = cat === "weapon" ? $dataWeapons : (cat === "armor" ? $dataArmors : $dataItems);
    const q = STATE.itemQuery.trim().toLowerCase();
    const matches = [];
    for (let i = 1; i < db.length; i++) {
      const entry = db[i];
      if (!entry || !entry.name) continue;
      if (q && !entry.name.toLowerCase().includes(q) && String(i) !== q) continue;
      matches.push(entry);
      if (matches.length >= 60) break;
    }
    const rows = matches.map((entry) => `
      <div class="tad-row">
        <div class="tad-row-info">
          <div class="tad-row-name">${esc(entry.name)} <span class="tad-row-meta">(#${entry.id})</span></div>
        </div>
        <div class="tad-row-actions">
          <button class="tad-btn sm" data-act="spawn" data-cat="${cat}" data-id="${entry.id}" data-qty="1">+1</button>
          <button class="tad-btn sm" data-act="spawn" data-cat="${cat}" data-id="${entry.id}" data-qty="10">+10</button>
        </div>
      </div>
    `).join("");

    body.innerHTML = `
      <div class="tad-section">Quick Kit</div>
      <div class="tad-grid">
        <button class="tad-btn" data-act="kit">Give Safe Utility Kit</button>
        <button class="tad-btn sm ${cat === "item" ? "on" : ""}" data-act="item-cat" data-cat="item">Items</button>
        <button class="tad-btn sm ${cat === "weapon" ? "on" : ""}" data-act="item-cat" data-cat="weapon">Weapons</button>
        <button class="tad-btn sm ${cat === "armor" ? "on" : ""}" data-act="item-cat" data-cat="armor">Armors</button>
      </div>
      <input id="tad-item-search" class="tad-search" type="text" placeholder="Search name or ID (e.g. soul stone, meat grinder, UNUSED)..." value="${esc(STATE.itemQuery)}" />
      <div class="tad-note">Showing ${matches.length} ${cat}(s).</div>
      ${rows}
    `;
  }

  function render() {
    const panel = document.getElementById("tad-panel");
    if (!panel) return;
    panel.classList.toggle("open", STATE.open);
    if (!STATE.open) return;

    panel.querySelectorAll(".tad-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === STATE.tab);
    });

    const body = document.getElementById("tad-body");
    if (STATE.tab === "status") renderStatus(body);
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
      else if (act === "god") {
        STATE.godMode = !STATE.godMode;
        if (STATE.godMode) healParty();
        notify(`God Mode ${STATE.godMode ? "ON" : "OFF"}`);
        render();
      }
      else if (act === "noclip") {
        STATE.noClip = !STATE.noClip;
        applySpeedAndNoClip();
        notify(`No-Clip ${STATE.noClip ? "ON" : "OFF"}`);
        render();
      }
      else if (act === "speed") {
        STATE.speedLevel = (STATE.speedLevel + 1) % 3;
        applySpeedAndNoClip();
        notify(`Speed ${STATE.speedLevel + 1}x`);
        render();
      }
      else if (act === "save") {
        STATE.open = false; render();
        SceneManager.push(Scene_Save);
      }
      else if (act === "ce-teleport") {
        STATE.open = false; render();
        if (inGame() && $gameTemp) $gameTemp.reserveCommonEvent(347);
        notify("Triggered Teleport (CE 347)");
      }
      else if (act === "goto-hexen") {
        STATE.open = false; render();
        if (inGame() && $gamePlayer) $gamePlayer.reserveTransfer(31, 8, 8, 2, 0);
        notify("Warping to Hexen (Map 31)");
      }
      else if (act === "native-debug") {
        STATE.open = false; render();
        if (typeof Scene_Debug !== "undefined") SceneManager.push(Scene_Debug);
      }
      else if (act === "world-mode") {
        STATE.worldMode = btn.dataset.mode; render();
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
        notify(`Bible #${id} -> ${next ? "ON" : "OFF"}`);
        render();
      }
      else if (act === "var-add") {
        const id = Number(btn.dataset.id);
        const delta = Number(btn.dataset.delta);
        $gameVariables.setValue(id, $gameVariables.value(id) + delta);
        render();
      }
      else if (act === "var-set") {
        const id = Number(btn.dataset.id);
        $gameVariables.setValue(id, Number(btn.dataset.val));
        notify(`Var #${id} = ${btn.dataset.val}`);
        render();
      }
      else if (act === "var-prompt") {
        const id = Number(btn.dataset.id);
        const raw = window.prompt(`Set Variable #${id} (${$dataSystem.variables[id] || ""}):`, String($gameVariables.value(id)));
        if (raw !== null && raw.trim() !== "") {
          const n = Number(raw);
          if (!Number.isNaN(n)) {
            $gameVariables.setValue(id, n);
            notify(`Var #${id} = ${n}`);
          }
        }
        render();
      }
      else if (act === "skill-party") {
        STATE.skillAllParty = !STATE.skillAllParty;
        render();
      }
      else if (act === "learn-skill") {
        const id = Number(btn.dataset.id);
        const sk = $dataSkills[id];
        if (sk) {
          const targets = STATE.skillAllParty ? $gameParty.members() : [$gameParty.leader()];
          targets.forEach((actor) => { if (actor) actor.learnSkill(id); });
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
        const x = Number(btn.dataset.x);
        const y = Number(btn.dataset.y);
        STATE.open = false; render();
        $gamePlayer.reserveTransfer($gameMap.mapId(), x, y, $gamePlayer.direction(), 0);
        notify(`Warped to (${x}, ${y})`);
      }
      else if (act === "goto-map") {
        const id = Number(btn.dataset.id);
        STATE.open = false; render();
        $gamePlayer.reserveTransfer(id, 8, 8, 2, 0);
        notify(`Warping to Map #${id}`);
      }
      else if (act === "item-cat") {
        STATE.itemCat = btn.dataset.cat; render();
      }
      else if (act === "add-item") {
        const item = $dataItems[Number(btn.dataset.id)];
        const qty = Number(btn.dataset.qty || 1);
        if (item) { $gameParty.gainItem(item, qty); notify(`+${qty} ${item.name}`); }
        render();
      }
      else if (act === "spawn") {
        const cat = btn.dataset.cat;
        const db = cat === "weapon" ? $dataWeapons : (cat === "armor" ? $dataArmors : $dataItems);
        const entry = db[Number(btn.dataset.id)];
        const qty = Number(btn.dataset.qty || 1);
        if (entry) { $gameParty.gainItem(entry, qty); notify(`+${qty} ${entry.name}`); }
        render();
      }
      else if (act === "kit") {
        UTILITY_KIT_ITEMS.forEach(([id, qty]) => {
          if ($dataItems[id]) $gameParty.gainItem($dataItems[id], qty);
        });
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
    if (!START_VISIBLE) fab.style.display = "none";

    // Draggable FAB that distinguishes tap from drag
    let dragStart = null;
    let moved = false;
    fab.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      dragStart = { x: e.clientX, y: e.clientY, r: parseFloat(getComputedStyle(fab).right), t: parseFloat(getComputedStyle(fab).top) };
      moved = false;
      try { fab.setPointerCapture(e.pointerId); } catch (_) {}
    });
    fab.addEventListener("pointermove", (e) => {
      if (!dragStart) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
      if (moved) {
        fab.style.right = Math.max(4, Math.min(window.innerWidth - 52, dragStart.r - dx)) + "px";
        fab.style.top = Math.max(4, Math.min(window.innerHeight - 52, dragStart.t + dy)) + "px";
      }
    });
    fab.addEventListener("pointerup", (e) => {
      e.stopPropagation();
      if (dragStart && !moved) {
        STATE.open = !STATE.open;
        render();
      }
      dragStart = null;
    });

    const panel = document.createElement("div");
    panel.id = "tad-panel";
    panel.innerHTML = `
      <div id="tad-header">
        <div id="tad-title">Termina Admin Debug <span>Android / MV</span></div>
        <button id="tad-close" type="button">✕</button>
      </div>
      <div id="tad-tabs">
        <button class="tad-tab" data-tab="status">Status</button>
        <button class="tad-tab" data-tab="world">World / End A</button>
        <button class="tad-tab" data-tab="hexen">Hexen / Skills</button>
        <button class="tad-tab" data-tab="maps">Maps / Events</button>
        <button class="tad-tab" data-tab="items">Items / Kit</button>
      </div>
      <div id="tad-body"></div>
    `;

    // Prevent clicks/touches inside overlay from moving player underneath
    ["touchstart", "touchmove", "touchend", "mousedown", "mouseup", "pointerdown", "click"].forEach((ev) => {
      panel.addEventListener(ev, (e) => e.stopPropagation());
    });

    panel.querySelector("#tad-close").addEventListener("click", () => {
      STATE.open = false;
      render();
    });
    panel.querySelectorAll(".tad-tab").forEach((t) => {
      t.addEventListener("click", () => {
        STATE.tab = t.dataset.tab;
        render();
      });
    });
    panel.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-act]");
      if (btn) handleAction(btn);
    });

    const toast = document.createElement("div");
    toast.id = "tad-toast";

    document.body.appendChild(fab);
    document.body.appendChild(panel);
    document.body.appendChild(toast);
  }

  // Safe public helper
  window.TerminaAdmin = {
    open() { STATE.open = true; render(); },
    close() { STATE.open = false; render(); },
    toggle() { STATE.open = !STATE.open; render(); },
    showButton(v) {
      const fab = document.getElementById("tad-fab");
      if (fab) fab.style.display = v ? "" : "none";
    },
  };

  if (document.body) mountUI();
  else window.addEventListener("DOMContentLoaded", mountUI);
})();
