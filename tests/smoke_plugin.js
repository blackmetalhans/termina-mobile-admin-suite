// Mocked RPG Maker MV smoke test for plugins/TerminaAdminDebug.js (v3.0.0)
// Verifies clean boot, profile auto-detection (termina / fh1 / generic), and snapshot API.
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const pluginPath = path.resolve(__dirname, "..", "plugins", "TerminaAdminDebug.js");
const pluginSrc = fs.readFileSync(pluginPath, "utf8");

function makeMockEl(tag) {
  const listeners = {};
  return {
    tagName: tag,
    id: "",
    className: "",
    textContent: "",
    innerHTML: "",
    dataset: {},
    style: { cssText: "", right: "12px", top: "12px", display: "" },
    width: 0,
    height: 0,
    classList: {
      add() {},
      remove() {},
      toggle() {},
    },
    addEventListener(ev, fn) { listeners[ev] = fn; },
    appendChild() {},
    setPointerCapture() {},
    querySelector() { return makeMockEl("button"); },
    querySelectorAll() { return []; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 816, height: 624 }; },
    getContext() {
      return {
        setTransform() {}, clearRect() {}, strokeRect() {}, fillRect() {},
        beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, stroke() {},
        fillText() {}, measureText() { return { width: 20 }; },
      };
    },
  };
}

function runProfile(label, dataSystem, dataMapInfos, expectedProfile) {
  const els = {};
  const sandbox = {
    console,
    Date,
    Math,
    JSON,
    Number,
    String,
    Array,
    Boolean,
    RegExp,
    setTimeout: () => 1,
    clearTimeout: () => {},
    localStorage: { getItem: () => null, setItem: () => {} },
    navigator: {},
    window: null,
    document: {
      body: makeMockEl("body"),
      head: makeMockEl("head"),
      createElement: (tag) => makeMockEl(tag),
      getElementById: (id) => els[id] || null,
      addEventListener() {},
    },
    Graphics: { width: 816, height: 624, frameCount: 0 },
    PluginManager: { parameters: () => ({}) },
    Scene_Map: function Scene_Map() {},
    Scene_Battle: function Scene_Battle() {},
    Scene_Menu: function Scene_Menu() {},
    Scene_MenuBase: function Scene_MenuBase() {},
    Scene_Title: function Scene_Title() {},
    Scene_Gameover: function Scene_Gameover() {},
    SceneManager: { _scene: null, push() {} },
    DataManager: { loadGame: () => true },
    $dataSystem: dataSystem,
    $dataMapInfos: dataMapInfos,
    $dataItems: [null, { id: 1, name: "Soul stone" }],
    $dataWeapons: [null],
    $dataArmors: [null],
    $dataSkills: [null, { id: 1, name: "Hurting", mpCost: 10, description: "" }],
    $dataCommonEvents: [null],
    $gameParty: {
      members: () => [],
      leader: () => null,
      inBattle: () => false,
      gainItem() {},
      hasItem: () => false,
    },
    $gamePlayer: {
      x: 5, y: 5,
      isThrough: () => false,
      isMoveRouteForcing: () => false,
      moveSpeed: () => 4,
      setThrough() {},
      setMoveSpeed() {},
      locate() {},
      center() {},
      reserveTransfer() {},
    },
    $gameMap: {
      mapId: () => 1,
      width: () => 20,
      height: () => 20,
      tileWidth: () => 48,
      tileHeight: () => 48,
      displayX: () => 0,
      displayY: () => 0,
      isValid: (x, y) => x >= 0 && y >= 0 && x < 20 && y < 20,
      isPassable: () => true,
      isEventRunning: () => false,
      events: () => [],
    },
    $gameActors: { actor: () => null },
    $gameSwitches: { value: () => false, setValue() {} },
    $gameVariables: { value: () => 0, setValue() {} },
    $gameSelfSwitches: { value: () => false, setValue() {} },
    $gameTemp: { reserveCommonEvent() {} },
    $gameMessage: { clear() {} },
  };
  sandbox.window = sandbox;
  sandbox.window.innerWidth = 1280;
  sandbox.window.innerHeight = 720;
  sandbox.window.devicePixelRatio = 2;
  sandbox.window.addEventListener = () => {};
  sandbox.window.confirm = () => false;
  sandbox.window.prompt = () => null;
  sandbox.SceneManager._scene = new sandbox.Scene_Map();

  vm.runInNewContext(pluginSrc, sandbox, { filename: "TerminaAdminDebug.js" });

  assert.ok(sandbox.window.TerminaAdmin, `[${label}] TerminaAdmin API missing`);
  assert.strictEqual(sandbox.window.TerminaAdmin.version, "3.1.0", `[${label}] unexpected version`);
  assert.strictEqual(sandbox.window.TerminaAdmin.detectProfile(), expectedProfile, `[${label}] wrong profile`);
  const snap = JSON.parse(sandbox.window.TerminaAdmin.snapshot());
  assert.strictEqual(snap.profile, expectedProfile, `[${label}] snapshot profile mismatch`);
  console.log(`PASS [${label}]: profile=${snap.profile} version=${snap.pluginVersion} scene=${snap.scene}`);
}

runProfile(
  "Termina",
  { gameTitle: "Fear & Hunger 2: Termina", switches: new Array(4827).fill(""), variables: new Array(2640).fill("") },
  Object.assign(new Array(180).fill(null), { 31: { id: 31, name: "hexen" } }),
  "termina"
);

runProfile(
  "F&H1",
  { gameTitle: "Fear & Hunger", switches: new Array(1200).fill(""), variables: new Array(600).fill("") },
  Object.assign(new Array(145).fill(null), { 131: { id: 131, name: "person" } }),
  "fh1"
);

runProfile(
  "Generic RMMV",
  { gameTitle: "My Custom RPG", switches: new Array(200).fill(""), variables: new Array(100).fill("") },
  [null, { id: 1, name: "Start" }],
  "generic"
);
