/* Level maps and Fire Emblem-style battle definitions. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  function buildRun(spec) {
    var cols = spec.cols;
    var grid = [];
    var y, x, i;
    for (y = 0; y < 14; y++) {
      var row = [];
      for (x = 0; x < cols; x++) row.push(".");
      grid.push(row);
    }
    for (y = 12; y < 14; y++) for (x = 0; x < cols; x++) grid[y][x] = "#";
    (spec.gaps || []).forEach(function (g) {
      for (i = 0; i < g[1]; i++) {
        grid[12][g[0] + i] = ".";
        grid[13][g[0] + i] = ".";
      }
    });
    (spec.walls || []).forEach(function (wx) { grid[11][wx] = "#"; });
    (spec.bridges || []).forEach(function (b) {
      var by = b[2] == null ? 10 : b[2];
      for (var n = 0; n < b[1]; n++) grid[by][b[0] + n] = "=";
    });
    (spec.checks || []).forEach(function (cx) { grid[11][cx] = "C"; });
    if (spec.mid != null) grid[11][spec.mid] = "M";
    if (spec.goal != null) grid[11][spec.goal] = "G";
    var rows = grid.map(function (r) { return r.join(""); });
    var level = {};
    for (var k in spec) level[k] = spec[k];
    level.rows = rows;
    level.mode = spec.mode || "run";
    return level;
  }

  var laban = buildRun({
    id: "laban",
    name: "Escape from Laban",
    theme: "jerusalem",
    music: "march",
    lead: "laman",
    hero: "nephi",
    heroName: "The brothers",
    party: true,
    objective: "Laman is alone. Flee the house of Laban.",
    objective2: "All four brothers. Reach the city gate.",
    cols: 118,
    start: 2,
    goal: 112,
    mid: 52,
    midText: "Laman finds his brothers. Laban has taken the treasure and sent his servants after all of them.",
    hearts: 5,
    walls: [16, 34, 70, 88, 104],
    bridges: [[8, 8, 9], [22, 6, 10], [58, 10, 9], [78, 8, 10], [96, 6, 9]],
    checks: [54, 90],
    enemies: [
      { x: 10, left: 6, right: 14, speed: 0.5, phase: 1, kind: "guard" },
      { x: 26, left: 20, right: 32, speed: 0.55, phase: 1, kind: "guard" },
      { x: 42, left: 36, right: 48, speed: 0.5, phase: 1, kind: "guard" },
      { x: 62, left: 56, right: 68, speed: 0.7, phase: 2, kind: "guard", spear: true, chase: true },
      { x: 78, left: 72, right: 86, speed: 0.65, phase: 2, kind: "guard", spear: true, chase: true },
      { x: 94, left: 90, right: 102, speed: 0.7, phase: 2, kind: "guard", spear: true, chase: true },
      { x: 106, left: 104, right: 110, speed: 0.6, phase: 2, kind: "guard", chase: true }
    ]
  });

  var voyage = buildRun({
    id: "voyage",
    name: "The Great Waters",
    theme: "ship",
    music: "sea",
    hero: "nephi",
    heroName: "Nephi",
    objective: "Cross the storm-tossed deck. Reach the helm.",
    cols: 92,
    start: 2,
    goal: 88,
    hearts: 4,
    gaps: [[22, 2], [40, 2], [58, 2], [74, 2]],
    checks: [24, 42, 60],
    enemies: [
      { x: 10, left: 4, right: 16, speed: 0.4, phase: 1, kind: "barrel" },
      { x: 30, left: 26, right: 35, speed: 0.38, phase: 1, kind: "barrel" },
      { x: 48, left: 44, right: 52, speed: 0.4, phase: 1, kind: "barrel" },
      { x: 66, left: 62, right: 70, speed: 0.36, phase: 1, kind: "barrel" },
      { x: 80, left: 78, right: 83, speed: 0.34, phase: 1, kind: "barrel" }
    ]
  });

  var limhi = buildRun({
    id: "limhi",
    name: "Limhi's Escape",
    theme: "night",
    music: "field",
    hero: "people",
    heroName: "Limhi's people",
    objective: "The guards are drunken. Slip out by night.",
    cols: 88,
    start: 2,
    goal: 84,
    hearts: 4,
    walls: [18, 36, 54, 72],
    checks: [40],
    enemies: [
      { x: 10, left: 6, right: 16, speed: 0.38, phase: 1, kind: "guard" },
      { x: 26, left: 22, right: 33, speed: 0.32, phase: 1, kind: "sleeper" },
      { x: 32, left: 28, right: 34, speed: 0.4, phase: 1, kind: "guard" },
      { x: 46, left: 40, right: 52, speed: 0.3, phase: 1, kind: "sleeper" },
      { x: 48, left: 42, right: 52, speed: 0.42, phase: 1, kind: "guard" },
      { x: 64, left: 58, right: 70, speed: 0.28, phase: 1, kind: "sleeper" },
      { x: 66, left: 58, right: 70, speed: 0.4, phase: 1, kind: "guard" },
      { x: 78, left: 75, right: 82, speed: 0.36, phase: 1, kind: "guard" }
    ]
  });

  var almaflight = buildRun({
    id: "almaflight",
    name: "Flight from Amulon",
    theme: "canyon",
    music: "desert",
    hero: "alma",
    heroName: "Alma",
    objective: "Lead the people past the camp.",
    cols: 90,
    start: 2,
    goal: 86,
    hearts: 3,
    sleepX: 46,
    sleepText: "A deep sleep from the Lord falls upon the guards. Lead the people through.",
    gaps: [[20, 2], [66, 2]],
    walls: [12, 34],
    checks: [24, 48],
    enemies: [
      { x: 8, left: 5, right: 14, speed: 0.55, phase: 1, kind: "guard" },
      { x: 28, left: 24, right: 38, speed: 0.5, phase: 1, kind: "guard" },
      { x: 56, left: 52, right: 62, speed: 0.48, phase: 1, kind: "guard" },
      { x: 74, left: 70, right: 80, speed: 0.48, phase: 1, kind: "guard" }
    ]
  });

  var sebus = buildRun({
    id: "sebus",
    name: "Waters of Sebus",
    theme: "oasis",
    music: "march",
    hero: "ammon",
    heroName: "Ammon",
    objective: "Gather the scattered flocks. Reach the fold.",
    cols: 98,
    start: 2,
    goal: 94,
    hearts: 4,
    sling: true,
    need: 5,
    walls: [20, 38, 56, 74],
    checks: [48],
    pickups: [{ x: 12, kind: "sheep" }, { x: 28, kind: "sheep" }, { x: 46, kind: "sheep" }, { x: 64, kind: "sheep" }, { x: 82, kind: "sheep" }],
    enemies: [
      { x: 18, left: 16, right: 23, speed: 0.5, phase: 1, kind: "raider" },
      { x: 34, left: 31, right: 42, speed: 0.48, phase: 1, kind: "raider" },
      { x: 52, left: 49, right: 60, speed: 0.5, phase: 1, kind: "raider" },
      { x: 70, left: 67, right: 78, speed: 0.48, phase: 1, kind: "raider" },
      { x: 88, left: 85, right: 92, speed: 0.46, phase: 1, kind: "raider" }
    ]
  });

  var samuel = {
    id: "samuel",
    name: "Samuel on the Wall",
    theme: "wall",
    music: "field",
    mode: "dodge",
    hero: "samuel",
    heroName: "Samuel",
    objective: "Stand where the stones cannot reach you.",
    hearts: 4,
    duration: 1800,
    rows: ["."]
  };

  var hill = buildRun({
    id: "hill",
    name: "The Hill",
    theme: "ruins",
    music: "hush",
    hero: "moroni",
    heroName: "Moroni",
    objective: "Slip past the searchers. Hide the plates in the hill.",
    cols: 104,
    start: 2,
    goal: 100,
    hearts: 4,
    gaps: [[30, 2], [58, 2], [82, 2]],
    walls: [16, 44, 70],
    checks: [32, 60],
    enemies: [
      { x: 10, left: 6, right: 14, speed: 0.4, phase: 1, kind: "watcher" },
      { x: 22, left: 18, right: 27, speed: 0.28, phase: 1, kind: "sleeper" },
      { x: 38, left: 34, right: 42, speed: 0.42, phase: 1, kind: "watcher" },
      { x: 50, left: 46, right: 55, speed: 0.36, phase: 1, kind: "watcher" },
      { x: 68, left: 63, right: 72, speed: 0.3, phase: 1, kind: "sleeper" },
      { x: 74, left: 64, right: 78, speed: 0.4, phase: 1, kind: "watcher" },
      { x: 90, left: 86, right: 96, speed: 0.38, phase: 1, kind: "watcher" }
    ]
  });

  BoM.LEVELS = {
    laban: laban,
    voyage: voyage,
    limhi: limhi,
    almaflight: almaflight,
    samuel: samuel,
    hill: hill
  };

  function unit(partial) {
    var hp = partial.hp || 10;
    return {
      id: partial.id,
      name: partial.name,
      x: partial.x,
      y: partial.y,
      hp: hp,
      maxHp: hp,
      atk: partial.atk != null ? partial.atk : 5,
      def: partial.def != null ? partial.def : 2,
      mov: partial.mov != null ? partial.mov : 4,
      range: partial.range || [1, 1],
      miracle: !!partial.miracle,
      leader: !!partial.leader,
      boss: !!partial.boss,
      acted: false,
      dead: false,
      side: partial.side || "player",
      role: partial.role || "soldier"
    };
  }

  BoM.BATTLES = {
    moroni: {
      id: "moroni",
      name: "The City of Noah",
      objective: "Hold the forts. Defeat the Lamanite captain.",
      music: "battle",
      win: "boss",
      cols: 12,
      rows: 8,
      terrain: [
        "TT.FFW.FFF..",
        "T..F.W..FF..",
        "T....W..F...",
        "............",
        "..T.........",
        "T....W..F...",
        "T..F.W...F..",
        "TT.FFW.FF..."
      ],
      units: [
        unit({ id: "moroni", name: "Captain Moroni", x: 1, y: 3, side: "player", role: "moroni", hp: 22, atk: 8, def: 5, mov: 5, leader: true }),
        unit({ id: "s1", name: "Nephite soldier", x: 0, y: 2, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        unit({ id: "s2", name: "Nephite soldier", x: 0, y: 5, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        unit({ id: "a1", name: "Nephite archer", x: 0, y: 1, side: "player", role: "archer", hp: 11, atk: 6, def: 2, mov: 4, range: [1, 2] }),
        unit({ id: "a2", name: "Nephite archer", x: 2, y: 6, side: "player", role: "archer", hp: 11, atk: 6, def: 2, mov: 4, range: [1, 2] }),
        unit({ id: "cap", name: "Lamanite captain", x: 10, y: 3, side: "enemy", role: "lcaptain", hp: 18, atk: 7, def: 3, mov: 5, leader: true, boss: true }),
        unit({ id: "e1", name: "Lamanite soldier", x: 9, y: 2, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 4 }),
        unit({ id: "e2", name: "Lamanite soldier", x: 8, y: 4, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 4 }),
        unit({ id: "e3", name: "Lamanite soldier", x: 9, y: 6, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 4 }),
        unit({ id: "e4", name: "Lamanite archer", x: 11, y: 1, side: "enemy", role: "larcher", hp: 9, atk: 5, def: 1, mov: 4, range: [1, 2] }),
        unit({ id: "e5", name: "Lamanite archer", x: 11, y: 5, side: "enemy", role: "larcher", hp: 9, atk: 5, def: 1, mov: 4, range: [1, 2] })
      ]
    },
    striplings: {
      id: "striplings",
      name: "Helaman's Two Thousand",
      objective: "Defeat the Lamanite captain. Helaman must live.",
      music: "battle",
      win: "boss",
      cols: 12,
      rows: 8,
      terrain: [
        "M..........M",
        "....FF......",
        "............",
        ".....F......",
        "............",
        "..FF........",
        "............",
        "M..........M"
      ],
      units: [
        unit({ id: "helaman", name: "Helaman", x: 1, y: 6, side: "player", role: "helaman", hp: 20, atk: 4, def: 4, mov: 5, leader: true }),
        unit({ id: "y1", name: "Stripling", x: 3, y: 5, side: "player", role: "youth", hp: 13, atk: 6, def: 5, mov: 5, miracle: true }),
        unit({ id: "y2", name: "Stripling", x: 4, y: 5, side: "player", role: "youth", hp: 13, atk: 6, def: 5, mov: 5, miracle: true }),
        unit({ id: "y3", name: "Stripling", x: 5, y: 5, side: "player", role: "youth", hp: 13, atk: 6, def: 5, mov: 5, miracle: true }),
        unit({ id: "y4", name: "Stripling", x: 6, y: 5, side: "player", role: "youth", hp: 13, atk: 6, def: 5, mov: 5, miracle: true }),
        unit({ id: "y5", name: "Stripling", x: 5, y: 6, side: "player", role: "youth", hp: 13, atk: 6, def: 5, mov: 5, miracle: true }),
        unit({ id: "cap", name: "Lamanite captain", x: 9, y: 1, side: "enemy", role: "lcaptain", hp: 20, atk: 6, def: 3, mov: 5, leader: true, boss: true }),
        unit({ id: "e1", name: "Lamanite soldier", x: 3, y: 1, side: "enemy", role: "lamanite", hp: 11, atk: 6, def: 2, mov: 4 }),
        unit({ id: "e2", name: "Lamanite soldier", x: 5, y: 1, side: "enemy", role: "lamanite", hp: 11, atk: 6, def: 2, mov: 4 }),
        unit({ id: "e3", name: "Lamanite soldier", x: 7, y: 1, side: "enemy", role: "lamanite", hp: 11, atk: 6, def: 2, mov: 4 }),
        unit({ id: "e4", name: "Lamanite soldier", x: 6, y: 2, side: "enemy", role: "lamanite", hp: 11, atk: 6, def: 2, mov: 4 }),
        unit({ id: "e5", name: "Lamanite soldier", x: 8, y: 2, side: "enemy", role: "lamanite", hp: 11, atk: 6, def: 2, mov: 4 })
      ]
    },
    gidgiddoni: {
      id: "gidgiddoni",
      name: "Gidgiddoni's Stand",
      objective: "Defeat Giddianhi.",
      music: "battle",
      win: "boss",
      cols: 12,
      rows: 8,
      terrain: [
        "TTT.MM.FF...",
        "T...M......F",
        "T...........",
        "T...........",
        "T...........",
        "T...M......F",
        "TTT.MM.FF...",
        "TTT.MMMMMMMM"
      ],
      units: [
        unit({ id: "gid", name: "Gidgiddoni", x: 1, y: 0, side: "player", role: "gid", hp: 22, atk: 8, def: 5, mov: 5, leader: true }),
        unit({ id: "s1", name: "Nephite soldier", x: 0, y: 2, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        unit({ id: "s2", name: "Nephite soldier", x: 0, y: 3, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        unit({ id: "s3", name: "Nephite soldier", x: 0, y: 4, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        unit({ id: "a1", name: "Nephite archer", x: 2, y: 2, side: "player", role: "archer", hp: 11, atk: 6, def: 2, mov: 4, range: [1, 2] }),
        unit({ id: "a2", name: "Nephite archer", x: 2, y: 4, side: "player", role: "archer", hp: 11, atk: 6, def: 2, mov: 4, range: [1, 2] }),
        unit({ id: "boss", name: "Giddianhi", x: 11, y: 3, side: "enemy", role: "giddianhi", hp: 20, atk: 7, def: 3, mov: 5, leader: true, boss: true }),
        unit({ id: "r1", name: "Robber", x: 8, y: 2, side: "enemy", role: "robber", hp: 12, atk: 6, def: 2, mov: 4 }),
        unit({ id: "r2", name: "Robber", x: 10, y: 2, side: "enemy", role: "robber", hp: 12, atk: 6, def: 2, mov: 4 }),
        unit({ id: "r3", name: "Robber", x: 9, y: 4, side: "enemy", role: "robber", hp: 12, atk: 6, def: 2, mov: 4 }),
        unit({ id: "r4", name: "Robber", x: 11, y: 5, side: "enemy", role: "robber", hp: 12, atk: 6, def: 2, mov: 4 }),
        unit({ id: "r5", name: "Robber", x: 8, y: 5, side: "enemy", role: "robber", hp: 12, atk: 6, def: 2, mov: 4 })
      ]
    }
  };

  function validate() {
    var id, L, r, i, u, seen, ch;
    for (id in BoM.LEVELS) {
      L = BoM.LEVELS[id];
      if (L.mode === "dodge") continue;
      if (!L.rows || !L.rows.length) throw new Error(id + " has no rows");
      for (r = 0; r < L.rows.length; r++) {
        if (L.rows[r].length !== L.cols) throw new Error(id + " row " + r + " width");
      }
      if (!L.rows.some(function (row) { return row.indexOf("G") >= 0; })) throw new Error(id + " missing goal");
    }
    for (id in BoM.BATTLES) {
      L = BoM.BATTLES[id];
      if (L.terrain.length !== L.rows) throw new Error(id + " terrain rows");
      seen = {};
      for (r = 0; r < L.terrain.length; r++) {
        if (L.terrain[r].length !== L.cols) throw new Error(id + " terrain width " + r + " " + L.terrain[r].length);
      }
      for (i = 0; i < L.units.length; i++) {
        u = L.units[i];
        if (u.y < 0 || u.x < 0 || u.y >= L.rows || u.x >= L.cols) throw new Error(id + " unit off map " + u.id);
        ch = L.terrain[u.y].charAt(u.x);
        if (ch === "W" || ch === "M" || ch === "#") throw new Error(id + " unit " + u.id + " on " + ch);
        if (seen[u.x + "," + u.y]) throw new Error(id + " stacked " + u.id);
        seen[u.x + "," + u.y] = true;
        if (u.hp) u.maxHp = u.hp;
      }
    }
  }

  validate();
})(typeof globalThis !== "undefined" ? globalThis : this);
