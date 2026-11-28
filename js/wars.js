/* Later Nephite wars. Objectives vary: flank, seize, survive, intercept, escort. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  function U(p) {
    var hp = p.hp || 10;
    return {
      id: p.id,
      name: p.name,
      x: p.x,
      y: p.y,
      hp: hp,
      maxHp: hp,
      atk: p.atk != null ? p.atk : 5,
      def: p.def != null ? p.def : 2,
      mov: p.mov != null ? p.mov : 4,
      range: p.range || [1, 1],
      miracle: !!p.miracle,
      leader: !!p.leader,
      boss: !!p.boss,
      side: p.side || "player",
      role: p.role || "soldier",
      arrive: p.arrive || 0,
      arriveNote: p.arriveNote || "",
      march: p.march || null,
      hold: !!p.hold
    };
  }

  var extra = {
    sidon: {
      id: "sidon",
      name: "The River Sidon",
      objective: "Defeat Zerahemnah. Lehi falls on the flank.",
      cols: 12,
      rows: 8,
      goal: { type: "boss" },
      terrain: [
        "TT.FFW..FFF.",
        "T....W....F.",
        "T....W......",
        "............",
        "..T.........",
        "T....W......",
        "T..F.W...FF.",
        "TT.FFW..FF.."
      ],
      units: [
        U({ id: "moroni", name: "Captain Moroni", x: 1, y: 3, side: "player", role: "moroni", hp: 22, atk: 8, def: 5, mov: 5, leader: true }),
        U({ id: "s1", name: "Nephite soldier", x: 0, y: 2, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        U({ id: "s2", name: "Nephite soldier", x: 0, y: 4, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        U({ id: "a1", name: "Nephite archer", x: 1, y: 1, side: "player", role: "archer", hp: 11, atk: 6, def: 2, mov: 4, range: [1, 2] }),
        U({ id: "lehi", name: "Lehi", x: 11, y: 3, side: "player", role: "lehi", hp: 18, atk: 8, def: 4, mov: 5, arrive: 2, arriveNote: "Lehi falls upon the flank" }),
        U({ id: "l2", name: "Lehi's soldier", x: 11, y: 2, side: "player", role: "soldier", hp: 13, atk: 7, def: 3, mov: 4, arrive: 2 }),
        U({ id: "l3", name: "Lehi's soldier", x: 10, y: 4, side: "player", role: "soldier", hp: 13, atk: 7, def: 3, mov: 4, arrive: 2 }),
        U({ id: "zer", name: "Zerahemnah", x: 8, y: 3, side: "enemy", role: "zerahemnah", hp: 20, atk: 7, def: 3, mov: 4, leader: true, boss: true }),
        U({ id: "e1", name: "Lamanite soldier", x: 6, y: 2, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 4 }),
        U({ id: "e2", name: "Lamanite soldier", x: 7, y: 4, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 4 }),
        U({ id: "e3", name: "Lamanite soldier", x: 9, y: 1, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 4 }),
        U({ id: "e4", name: "Lamanite archer", x: 9, y: 5, side: "enemy", role: "larcher", hp: 9, atk: 5, def: 1, mov: 4, range: [1, 2] })
      ]
    },
    mulek: {
      id: "mulek",
      name: "The Taking of Mulek",
      objective: "Lure them out. Seize the gold square, the city.",
      cols: 12,
      rows: 8,
      goal: { type: "seize", x: 1, y: 3 },
      terrain: [
        "TTT.........",
        "T...........",
        "T...........",
        "T.T.........",
        "T...........",
        "T...........",
        "TTT.........",
        "............"
      ],
      units: [
        U({ id: "teancum", name: "Teancum", x: 10, y: 3, side: "player", role: "teancum", hp: 16, atk: 6, def: 4, mov: 3, hold: true }),
        U({ id: "decoy", name: "Decoy band", x: 9, y: 4, side: "player", role: "soldier", hp: 14, atk: 5, def: 4, mov: 3, hold: true }),
        U({ id: "moroni", name: "Captain Moroni", x: 0, y: 3, side: "player", role: "moroni", hp: 20, atk: 8, def: 4, mov: 5, leader: true, arrive: 2, arriveNote: "Moroni comes in behind them" }),
        U({ id: "s1", name: "Nephite soldier", x: 0, y: 2, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4, arrive: 2 }),
        U({ id: "s2", name: "Nephite soldier", x: 0, y: 4, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4, arrive: 2 }),
        U({ id: "cap", name: "Lamanite captain", x: 1, y: 3, side: "enemy", role: "lcaptain", hp: 14, atk: 5, def: 2, mov: 4, leader: true }),
        U({ id: "e1", name: "Lamanite soldier", x: 2, y: 2, side: "enemy", role: "lamanite", hp: 10, atk: 5, def: 2, mov: 4 }),
        U({ id: "e2", name: "Lamanite soldier", x: 2, y: 4, side: "enemy", role: "lamanite", hp: 10, atk: 5, def: 2, mov: 4 }),
        U({ id: "e3", name: "Lamanite soldier", x: 3, y: 3, side: "enemy", role: "lamanite", hp: 10, atk: 5, def: 2, mov: 4 })
      ]
    },
    cumeni: {
      id: "cumeni",
      name: "The Siege of Cumeni",
      objective: "Hold the city through 4 turns.",
      cols: 12,
      rows: 8,
      goal: { type: "survive", turns: 4 },
      terrain: [
        "TTT....MMMMM",
        "T......M....",
        "TT..........",
        "T...........",
        "TT..........",
        "T......M....",
        "TTT....MMMMM",
        "............"
      ],
      units: [
        U({ id: "helaman", name: "Helaman", x: 1, y: 3, side: "player", role: "helaman", hp: 22, atk: 4, def: 5, mov: 4, leader: true }),
        U({ id: "y1", name: "Stripling", x: 0, y: 2, side: "player", role: "youth", hp: 12, atk: 5, def: 5, mov: 4, miracle: true }),
        U({ id: "y2", name: "Stripling", x: 0, y: 4, side: "player", role: "youth", hp: 12, atk: 5, def: 5, mov: 4, miracle: true }),
        U({ id: "y3", name: "Stripling", x: 1, y: 1, side: "player", role: "youth", hp: 12, atk: 5, def: 5, mov: 4, miracle: true }),
        U({ id: "y4", name: "Stripling", x: 1, y: 5, side: "player", role: "youth", hp: 12, atk: 5, def: 5, mov: 4, miracle: true }),
        U({ id: "e1", name: "Lamanite soldier", x: 8, y: 2, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 4 }),
        U({ id: "e2", name: "Lamanite soldier", x: 9, y: 3, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 4 }),
        U({ id: "e3", name: "Lamanite soldier", x: 8, y: 4, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 4 }),
        U({ id: "e4", name: "Lamanite captain", x: 10, y: 3, side: "enemy", role: "lcaptain", hp: 14, atk: 6, def: 2, mov: 4, arrive: 3, arriveNote: "A fresh band presses the siege" })
      ]
    },
    zarahemla: {
      id: "zarahemla",
      name: "Zarahemla Regained",
      objective: "With Pahoran, seize the judgment seat.",
      cols: 12,
      rows: 8,
      goal: { type: "seize", x: 2, y: 1 },
      terrain: [
        ".TTT........",
        ".T.T........",
        ".TTT........",
        "............",
        "......FF....",
        "............",
        "............",
        "............"
      ],
      units: [
        U({ id: "moroni", name: "Captain Moroni", x: 4, y: 6, side: "player", role: "moroni", hp: 22, atk: 8, def: 5, mov: 5, leader: true }),
        U({ id: "pahoran", name: "Pahoran", x: 6, y: 6, side: "player", role: "pahoran", hp: 16, atk: 5, def: 3, mov: 4 }),
        U({ id: "s1", name: "Nephite soldier", x: 3, y: 5, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        U({ id: "s2", name: "Nephite soldier", x: 5, y: 5, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        U({ id: "s3", name: "Nephite soldier", x: 7, y: 5, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        U({ id: "king", name: "King-man", x: 2, y: 1, side: "enemy", role: "kingman", hp: 16, atk: 6, def: 3, mov: 3, leader: true }),
        U({ id: "k1", name: "Dissenter", x: 3, y: 2, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 3 }),
        U({ id: "k2", name: "Dissenter", x: 1, y: 2, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 3 }),
        U({ id: "k3", name: "Dissenter", x: 4, y: 3, side: "enemy", role: "lamanite", hp: 11, atk: 5, def: 2, mov: 3 })
      ]
    },
    bountiful: {
      id: "bountiful",
      name: "The March to Bountiful",
      objective: "Stop Coriantumr before the gold square.",
      cols: 12,
      rows: 8,
      goal: { type: "intercept", x: 11, y: 3 },
      terrain: [
        "MMMM........",
        "............",
        "............",
        "............",
        "............",
        "............",
        "MMMM........",
        "............"
      ],
      units: [
        U({ id: "moronihah", name: "Moronihah", x: 7, y: 2, side: "player", role: "moronihah", hp: 18, atk: 8, def: 4, mov: 5, leader: true }),
        U({ id: "lehi", name: "Lehi", x: 7, y: 4, side: "player", role: "lehi", hp: 18, atk: 8, def: 4, mov: 5 }),
        U({ id: "s1", name: "Nephite soldier", x: 6, y: 3, side: "player", role: "soldier", hp: 16, atk: 7, def: 4, mov: 4 }),
        U({ id: "s2", name: "Nephite soldier", x: 8, y: 3, side: "player", role: "soldier", hp: 14, atk: 7, def: 3, mov: 4 }),
        U({ id: "cor", name: "Coriantumr", x: 1, y: 3, side: "enemy", role: "coriantumr", hp: 18, atk: 7, def: 3, mov: 4, leader: true, boss: true, march: { x: 11, y: 3 } }),
        U({ id: "e1", name: "Dissenter", x: 0, y: 2, side: "enemy", role: "lamanite", hp: 10, atk: 5, def: 2, mov: 3 }),
        U({ id: "e2", name: "Dissenter", x: 0, y: 4, side: "enemy", role: "lamanite", hp: 10, atk: 5, def: 2, mov: 3 })
      ]
    },
    retreat: {
      id: "retreat",
      name: "Mormon's Retreat",
      objective: "Lead Mormon to the gold square. This is a withdrawal.",
      cols: 12,
      rows: 8,
      goal: { type: "escort", unit: "mormon", x: 10, y: 6 },
      terrain: [
        "MMMMMMMMMMMM",
        "............",
        "..FF........",
        "............",
        "......FF....",
        "............",
        "............",
        "............"
      ],
      units: [
        U({ id: "mormon", name: "Mormon", x: 2, y: 6, side: "player", role: "mormon", hp: 20, atk: 5, def: 4, mov: 5, leader: true }),
        U({ id: "s1", name: "Nephite soldier", x: 3, y: 5, side: "player", role: "soldier", hp: 14, atk: 6, def: 3, mov: 4 }),
        U({ id: "s2", name: "Nephite soldier", x: 4, y: 4, side: "player", role: "soldier", hp: 14, atk: 6, def: 3, mov: 4 }),
        U({ id: "s3", name: "Nephite soldier", x: 2, y: 4, side: "player", role: "soldier", hp: 14, atk: 6, def: 3, mov: 4 }),
        U({ id: "e1", name: "Lamanite soldier", x: 2, y: 1, side: "enemy", role: "lamanite", hp: 12, atk: 6, def: 2, mov: 3 }),
        U({ id: "e2", name: "Lamanite soldier", x: 5, y: 1, side: "enemy", role: "lamanite", hp: 12, atk: 6, def: 2, mov: 3 }),
        U({ id: "e3", name: "Lamanite soldier", x: 8, y: 1, side: "enemy", role: "lamanite", hp: 12, atk: 6, def: 2, mov: 3 }),
        U({ id: "e4", name: "Lamanite captain", x: 4, y: 2, side: "enemy", role: "lcaptain", hp: 14, atk: 6, def: 2, mov: 3 })
      ]
    }
  };

  var id, battle, r, i, u, seen, ch;
  for (id in extra) {
    battle = extra[id];
    if (battle.terrain.length !== battle.rows) throw new Error(id + " rows");
    seen = {};
    for (r = 0; r < battle.terrain.length; r++) {
      if (battle.terrain[r].length !== battle.cols) throw new Error(id + " width " + r + " [" + battle.terrain[r] + "] " + battle.terrain[r].length);
    }
    for (i = 0; i < battle.units.length; i++) {
      u = battle.units[i];
      if (u.arrive) continue;
      ch = battle.terrain[u.y].charAt(u.x);
      if (ch === "W" || ch === "M" || ch === "#") throw new Error(id + " " + u.id + " on " + ch);
      if (seen[u.x + "," + u.y]) throw new Error(id + " stacked " + u.id);
      seen[u.x + "," + u.y] = true;
    }
    BoM.BATTLES[id] = battle;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
