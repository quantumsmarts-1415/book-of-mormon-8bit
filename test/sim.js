/* Headless playtest: every journey, every battle, and a full walk of the chapters. */
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var root = path.join(__dirname, "..");
var files = [
  "js/engine.js",
  "js/sprites.js",
  "js/data.js",
  "js/wars.js",
  "js/story.js",
  "js/platform.js",
  "js/brawl.js",
  "js/puzzle.js",
  "js/stealth.js",
  "js/tactics.js",
  "js/scenes.js",
  "js/game.js"
];

var sandbox = {
  console: console,
  performance: { now: function () { return Date.now(); } },
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  setInterval: setInterval,
  clearInterval: clearInterval,
  URLSearchParams: URLSearchParams
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
files.forEach(function (file) {
  var code = fs.readFileSync(path.join(root, file), "utf8");
  vm.runInContext(code, sandbox, { filename: file });
});

var BoM = sandbox.BoM;
var failed = 0;

function fail(msg) {
  failed += 1;
  console.error("FAIL " + msg);
}

function checkFont() {
  var bag = [];
  function walk(v, key) {
    if (key === "rows" || key === "terrain" || key === "range") return;
    if (typeof v === "string") bag.push(v);
    else if (Array.isArray(v)) v.forEach(function (item) { walk(item, key); });
    else if (v && typeof v === "object") {
      Object.keys(v).forEach(function (k) { walk(v[k], k); });
    }
  }
  walk(BoM.CHAPTERS, "chapters");
  walk(BoM.LEVELS, "levels");
  walk(BoM.BATTLES, "battles");
  var missing = {};
  var text = bag.join("\n");
  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);
    if (ch === "\n" || ch === " ") continue;
    if (!BoM.FONT[ch] && !BoM.FONT[ch.toUpperCase()]) missing[ch] = true;
  }
  var chars = Object.keys(missing);
  if (chars.length) fail("font missing: " + chars.map(function (c) { return c + " U+" + c.charCodeAt(0).toString(16); }).join(" "));
  else console.log("font ok");
}

function checkRefs() {
  BoM.CHAPTERS.forEach(function (ch) {
    if (!ch.beats || !ch.beats.length) fail(ch.id + " has no beats");
    ch.beats.forEach(function (b, i) {
      if (b.type === "play") {
        if (b.mode === "tactics" && !BoM.BATTLES[b.level]) fail(ch.id + " missing battle " + b.level);
        else if (b.mode === "brawl" && !BoM.BRAWLS[b.level]) fail(ch.id + " missing brawl " + b.level);
        else if (b.mode === "puzzle" && !BoM.PUZZLES[b.level]) fail(ch.id + " missing puzzle " + b.level);
        else if (b.mode === "stealth" && !BoM.STEALTHS[b.level]) fail(ch.id + " missing stealth " + b.level);
        else if (b.mode !== "tactics" && b.mode !== "brawl" && b.mode !== "puzzle" && b.mode !== "stealth" && !BoM.LEVELS[b.level]) fail(ch.id + " missing level " + b.level);
      } else if (b.type === "talk") {
        if (!b.paras || !b.paras.length) fail(ch.id + " empty talk " + i);
      } else if (b.type !== "end") fail(ch.id + " bad beat " + b.type);
    });
  });
  console.log("chapters " + BoM.CHAPTERS.length);
}

checkFont();
checkRefs();

Object.keys(BoM.LEVELS).forEach(function (id) {
  var res = BoM.Platform.simulate(id);
  console.log("level " + id + " won=" + res.won + " lost=" + res.lost + " x=" + res.x + " hp=" + res.hearts + " t=" + res.time + " " + (res.note || "") + " got=" + res.got);
  if (!res.won) fail("level " + id + " " + (res.note || "not won"));
});

Object.keys(BoM.BRAWLS).forEach(function (id) {
  var res = BoM.Brawl.simulate(id);
  console.log("brawl " + id + " won=" + res.won + " stocks=" + res.stocks + " t=" + res.time);
  if (!res.won) fail("brawl " + id + " " + (res.note || ""));
});

Object.keys(BoM.PUZZLES).forEach(function (id) {
  var res = BoM.Puzzle.simulate(id);
  console.log("puzzle " + id + " won=" + res.won + " " + (res.note || ""));
  if (!res.won) fail("puzzle " + id + " " + (res.note || ""));
});

Object.keys(BoM.STEALTHS).forEach(function (id) {
  var res = BoM.Stealth.simulate(id);
  console.log("stealth " + id + " won=" + res.won + " path=" + res.path + " " + (res.note || ""));
  if (!res.won) fail("stealth " + id + " " + (res.note || ""));
});

Object.keys(BoM.BATTLES).forEach(function (id) {
  var res = BoM.Tactics.simulate(id);
  console.log("battle " + id + " won=" + res.won + " lost=" + res.lost + " turns=" + res.turns + " guard=" + res.guard);
  if (!res.won) fail("battle " + id);
});

function checkTouchLogic() {
  var st = BoM.Tactics.create("sidon");
  var hero = null;
  var i;
  for (i = 0; i < st.units.length; i++) if (st.units[i].id === "moroni") hero = st.units[i];
  BoM.Tactics.update(st, { pointer: { type: "tap", x: 6 + hero.x * 26 + 8, y: 26 + hero.y * 26 + 8 } });
  if (st.mode !== "move" || st.sel !== "moroni") fail("tap did not select Moroni");
  BoM.Tactics.update(st, { pointer: { type: "tap", x: 6 + 6 * 26 + 8, y: 26 + 3 * 26 + 8 } });
  if (st.mode !== "act" || hero.x !== 6 || hero.y !== 3) fail("tap did not move Moroni beside the foe");
  var foe = null;
  for (i = 0; i < st.units.length; i++) if (st.units[i].id === "e1") foe = st.units[i];
  var before = foe.hp;
  BoM.Tactics.update(st, { pointer: { type: "tap", x: 6 + foe.x * 26 + 8, y: 26 + foe.y * 26 + 8 } });
  if (st.anim || foe.hp !== before) fail("first foe tap should show the forecast, not strike");
  if (st.cursor.x !== foe.x || st.cursor.y !== foe.y) fail("forecast cursor missed the foe");
  BoM.Tactics.update(st, { pointer: { type: "tap", x: 6 + foe.x * 26 + 8, y: 26 + foe.y * 26 + 8 } });
  if (!st.anim) fail("second foe tap did not attack");
  var herd = BoM.Puzzle.create();
  var x0 = herd.px;
  BoM.Puzzle.update(herd, { right: true });
  if (herd.px === x0) fail("herd step did not move");
  BoM.Puzzle.update(herd, { undo: true });
  if (herd.px !== x0) fail("herd undo did not restore the step");
  BoM.Puzzle.update(herd, { right: true });
  BoM.Puzzle.update(herd, { reset: true });
  if (herd.px !== x0 || herd.stageIndex !== 0) fail("herd reset did not restore the stage");
  console.log("touch logic ok");
}

checkTouchLogic();

var CONFIRM = {
  confirm: true, up: false, down: false, left: false, right: false,
  jump: false, cancel: false, action: false, endPhase: false, pause: false, mute: false
};

BoM.Save.data = { unlocked: 0, done: {}, sound: false, touch: false };
var guard = 0;
for (var c = 0; c < BoM.CHAPTERS.length; c++) {
  BoM.Game.startChapter(c);
  var spins = 0;
  while (BoM.Game.ch === c && BoM.Game.mode !== "title" && spins++ < 1500) {
    var mode = BoM.Game.mode;
    var runner = mode === "tactics" ? BoM.Tactics : mode === "brawl" ? BoM.Brawl : mode === "puzzle" ? BoM.Puzzle : mode === "stealth" ? BoM.Stealth : mode === "platform" ? BoM.Platform : null;
    if (runner) {
      var id = BoM.Game.levelId;
      var sim = runner.simulate(id);
      if (!sim.won) fail("walk " + mode + " " + id + " " + (sim.note || ""));
      BoM.Game.finishLevelForTest();
    } else {
      BoM.Game.frame(CONFIRM);
    }
    guard++;
  }
  if (BoM.Game.ch === c && c < BoM.CHAPTERS.length - 1) fail("chapter did not advance " + BoM.CHAPTERS[c].id + " mode=" + BoM.Game.mode);
}
if (BoM.Game.mode !== "title") fail("did not return to title, mode=" + BoM.Game.mode);
var allDone = BoM.CHAPTERS.every(function (ch) { return BoM.Save.data.done[ch.id]; });
if (!allDone) fail("not all chapters marked done");
else console.log("walkthrough ok in " + guard + " steps, back on title");

if (failed) {
  console.error(failed + " failure(s)");
  process.exit(1);
}
console.log("all playtests passed");
