/* Night work: slip through a camp, or carry wine to sleeping guards. No killing is shown. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  function level(def) {
    return def;
  }

  BoM.STEALTHS = {
    amalickiah: level({
      id: "amalickiah",
      name: "Teancum's Night",
      objective: "Reach the tent, then leave the camp.",
      music: "night",
      needWine: false,
      rows: [
        "##################",
        "#@BBBBBBBBBBBBBTB#",
        "#................#",
        "#..B..........B..#",
        "#................#",
        "#................#",
        "#..B..........B..#",
        "#................#",
        "#BXBBBBBBBBBBBBBB#",
        "##################"
      ],
      guards: [
        { x: 6, y: 4, vision: 3, path: [{ x: 4, y: 4 }, { x: 6, y: 4 }, { x: 8, y: 4 }, { x: 6, y: 4 }] },
        { x: 12, y: 6, vision: 3, path: [{ x: 12, y: 5 }, { x: 12, y: 6 }, { x: 12, y: 7 }, { x: 12, y: 6 }] }
      ]
    }),
    ammoron: level({
      id: "ammoron",
      name: "The Second Night",
      objective: "Reach Ammoron's tent, then the camp gate.",
      music: "night",
      needWine: false,
      rows: [
        "################",
        "#@BBBBBBBBBBBTB#",
        "#..............#",
        "#..B........B..#",
        "#..............#",
        "#..B........B..#",
        "#..............#",
        "#BXBBBBBBBBBBBB#",
        "################"
      ],
      guards: [
        { x: 5, y: 3, vision: 3, path: [{ x: 4, y: 3 }, { x: 6, y: 3 }, { x: 8, y: 3 }, { x: 6, y: 3 }] },
        { x: 11, y: 5, vision: 2, path: [{ x: 11, y: 4 }, { x: 11, y: 5 }, { x: 11, y: 6 }, { x: 11, y: 5 }] }
      ]
    }),
    gid: level({
      id: "gid",
      name: "The City of Gid",
      objective: "Bring the wine. The watch sleeps. Lead them out.",
      music: "night",
      needWine: true,
      rows: [
        "##################",
        "#@BBBBBBBWBBBBBB.#",
        "#................#",
        "#..B..........B..#",
        "#................#",
        "#..B....T.....B..#",
        "#................#",
        "#BXBBBBBBBBBBBBBB#",
        "##################"
      ],
      guards: [
        { x: 8, y: 3, vision: 3, path: [{ x: 6, y: 3 }, { x: 8, y: 3 }, { x: 10, y: 3 }, { x: 8, y: 3 }] },
        { x: 12, y: 5, vision: 2, path: [{ x: 12, y: 4 }, { x: 12, y: 5 }, { x: 12, y: 6 }, { x: 12, y: 5 }] }
      ]
    })
  };

  function parse(def) {
    var grid = def.rows.map(function (r) { return r.split(""); });
    var px = 1, py = 1, wineAt = null, tent = null, exit = null;
    var y, x, ch;
    for (y = 0; y < grid.length; y++) {
      for (x = 0; x < grid[0].length; x++) {
        ch = grid[y][x];
        if (ch === "@") { px = x; py = y; grid[y][x] = "."; }
        else if (ch === "W") { wineAt = { x: x, y: y }; grid[y][x] = "B"; }
        else if (ch === "T") { tent = { x: x, y: y }; }
        else if (ch === "X") { exit = { x: x, y: y }; grid[y][x] = "."; }
        else if (ch === "G") { grid[y][x] = "."; }
      }
    }
    return {
      id: def.id,
      name: def.name,
      objective: def.objective,
      music: def.music,
      needWine: !!def.needWine,
      grid: grid,
      cols: grid[0].length,
      rows: grid.length,
      px: px,
      py: py,
      wineAt: wineAt,
      tent: tent,
      exitAt: exit,
      wine: false,
      visited: false,
      script: def.script,
      guards: def.guards.map(function (g) {
        return { x: g.x, y: g.y, vision: g.vision, path: g.path, step: 0, asleep: false };
      }),
      hold: { up: 0, down: 0, left: 0, right: 0 },
      time: 0,
      moves: 0,
      won: false,
      lost: false,
      phase: "play",
      clearWait: 0,
      banner: def.needWine ? "The guards are awake. The wine is in the camp." : "The camp is dark. Reach the tent.",
      bannerT: 140,
      note: "",
      history: []
    };
  }

  function tile(state, x, y) {
    if (y < 0 || x < 0 || y >= state.rows || x >= state.cols) return "#";
    return state.grid[y][x];
  }

  function walkable(state, x, y) {
    var ch = tile(state, x, y);
    return ch === "." || ch === "B" || ch === "T";
  }

  function facing(g) {
    var next = g.path[(g.step + 1) % g.path.length];
    var dx = Math.sign(next.x - g.x);
    var dy = Math.sign(next.y - g.y);
    if (dx === 0 && dy === 0) {
      var prev = g.path[(g.step + g.path.length - 1) % g.path.length];
      dx = Math.sign(g.x - prev.x);
      dy = Math.sign(g.y - prev.y);
    }
    return [dx, dy];
  }

  function sees(state, g) {
    if (g.asleep) return false;
    if (tile(state, state.px, state.py) === "B") return false;
    var face = facing(g);
    if (face[0] === 0 && face[1] === 0) return false;
    var sideX = face[0] === 0 ? 1 : 0;
    var sideY = face[1] === 0 ? 1 : 0;
    var x = g.x;
    var y = g.y;
    var i;
    for (i = 0; i < g.vision; i++) {
      x += face[0];
      y += face[1];
      if (tile(state, x, y) === "#") return false;
      if (x === state.px && y === state.py) return true;
      if (i < 2) {
        if (state.px === x + sideX && state.py === y + sideY && tile(state, x + sideX, y + sideY) !== "#") return true;
        if (state.px === x - sideX && state.py === y - sideY && tile(state, x - sideX, y - sideY) !== "#") return true;
      }
    }
    return false;
  }

  function caught(state) {
    var i;
    for (i = 0; i < state.guards.length; i++) if (sees(state, state.guards[i])) return true;
    return false;
  }

  function stepGuards(state) {
    var i, g, n;
    for (i = 0; i < state.guards.length; i++) {
      g = state.guards[i];
      if (g.asleep) continue;
      g.step = (g.step + 1) % g.path.length;
      n = g.path[g.step];
      g.x = n.x;
      g.y = n.y;
    }
  }

  function giveWine(state) {
    if (!state.wine) return false;
    var i, g;
    for (i = 0; i < state.guards.length; i++) {
      g = state.guards[i];
      if (g.asleep) continue;
      if (Math.abs(g.x - state.px) + Math.abs(g.y - state.py) === 1) {
        g.asleep = true;
        state.banner = "The watch drinks, and sleeps.";
        state.bannerT = 90;
        BoM.Audio.sfx("coin");
        return true;
      }
    }
    return false;
  }

  function checkGoal(state) {
    if (state.tent && state.px === state.tent.x && state.py === state.tent.y && !state.visited) {
      state.visited = true;
      state.banner = state.needWine ? "The prisoners take heart. Lead them out." : "The tent is still. Slip away before dawn.";
      state.bannerT = 110;
    }
    if (state.visited && state.exitAt && state.px === state.exitAt.x && state.py === state.exitAt.y) {
      if (state.needWine) {
        var asleep = state.guards.every(function (g) { return g.asleep; });
        if (!asleep) return;
      }
      state.won = true;
      state.phase = "cleared";
      state.clearWait = 0;
      BoM.Audio.sfx("win");
    }
  }

  function rememberNight(state) {
    if (!state.history) return;
    state.history.push({
      px: state.px, py: state.py, wine: state.wine, visited: state.visited, moves: state.moves,
      wineAt: state.wineAt ? { x: state.wineAt.x, y: state.wineAt.y } : null,
      guards: state.guards.map(function (g) {
        return { x: g.x, y: g.y, vision: g.vision, path: g.path, step: g.step, asleep: g.asleep };
      })
    });
    if (state.history.length > 80) state.history.shift();
  }

  function undoNight(state) {
    if (!state.history || !state.history.length) return;
    var prev = state.history.pop();
    state.px = prev.px;
    state.py = prev.py;
    state.wine = prev.wine;
    state.visited = prev.visited;
    state.moves = prev.moves;
    state.wineAt = prev.wineAt;
    state.guards = prev.guards;
    state.lost = false;
    state.won = false;
    state.phase = "play";
  }

  function resetNight(state) {
    var fresh = parse(BoM.STEALTHS[state.id]);
    state.grid = fresh.grid;
    state.px = fresh.px;
    state.py = fresh.py;
    state.wineAt = fresh.wineAt;
    state.wine = false;
    state.visited = false;
    state.guards = fresh.guards;
    state.moves = 0;
    state.won = false;
    state.lost = false;
    state.phase = "play";
    state.hold = { up: 0, down: 0, left: 0, right: 0 };
    state.history = [];
    state.banner = fresh.banner;
    state.bannerT = 90;
    state.note = "";
  }

  function nightPointer(state, pointer) {
    if (!pointer) return null;
    var size = 24;
    var ox = Math.floor((BoM.W - state.cols * size) / 2);
    var oy = 32;
    if (pointer.type === "tap") {
      var tx = Math.floor((pointer.x - ox) / size);
      var ty = Math.floor((pointer.y - oy) / size);
      var dx = tx - state.px;
      var dy = ty - state.py;
      if (Math.abs(dx) + Math.abs(dy) !== 1) return null;
      return [dx, dy];
    }
    if (pointer.type === "swipe") {
      if (Math.abs(pointer.dx) < 10 && Math.abs(pointer.dy) < 10) return null;
      if (Math.abs(pointer.dx) >= Math.abs(pointer.dy)) return [pointer.dx > 0 ? 1 : -1, 0];
      return [0, pointer.dy > 0 ? 1 : -1];
    }
    return null;
  }

  function tryMove(state, dx, dy) {
    var nx = state.px + dx;
    var ny = state.py + dy;
    if (!walkable(state, nx, ny)) return;
    rememberNight(state);
    state.px = nx;
    state.py = ny;
    state.moves++;
    if (state.wineAt && state.px === state.wineAt.x && state.py === state.wineAt.y) {
      state.wine = true;
      state.wineAt = null;
      state.banner = "The wine is yours. Bring it to the watch.";
      state.bannerT = 90;
    }
    if (state.moves % 2 === 0) stepGuards(state);
    if (caught(state)) {
      state.lost = true;
      state.note = "seen";
      return;
    }
    checkGoal(state);
  }

  function create(id) {
    var def = BoM.STEALTHS[id];
    if (!def) throw new Error("missing stealth " + id);
    return parse(def);
  }

  function update(state, input) {
    if (!state || state.won || state.lost || state.phase === "cleared") return;
    input = input || {};
    state.time++;
    if (state.bannerT > 0) state.bannerT--;
    if (input.reset) { resetNight(state); return; }
    if (input.undo) { undoNight(state); return; }
    if (input.action || input.confirm) {
      if (state.needWine) {
        rememberNight(state);
        giveWine(state);
      }
    }
    var pointed = nightPointer(state, input.pointer);
    if (pointed) {
      state.hold = { up: 0, down: 0, left: 0, right: 0 };
      tryMove(state, pointed[0], pointed[1]);
      return;
    }
    var names = [["up", 0, -1], ["down", 0, 1], ["left", -1, 0], ["right", 1, 0]];
    var i, n, name;
    for (i = 0; i < names.length; i++) {
      name = names[i][0];
      if (input[name]) {
        n = (state.hold[name] || 0) + 1;
        state.hold[name] = n;
        if (n === 1 || (n > 14 && n % 5 === 0)) tryMove(state, names[i][1], names[i][2]);
      } else state.hold[name] = 0;
    }
  }

  function clone(s) {
    return {
      id: s.id, name: s.name, objective: s.objective, music: s.music, needWine: s.needWine,
      grid: s.grid, cols: s.cols, rows: s.rows, px: s.px, py: s.py,
      wineAt: s.wineAt ? { x: s.wineAt.x, y: s.wineAt.y } : null,
      tent: s.tent, exitAt: s.exitAt, wine: s.wine, visited: s.visited,
      guards: s.guards.map(function (g) {
        return { x: g.x, y: g.y, vision: g.vision, path: g.path, step: g.step, asleep: g.asleep };
      }),
      hold: { up: 0, down: 0, left: 0, right: 0 },
      time: s.time, moves: s.moves, won: s.won, lost: s.lost, phase: s.phase,
      clearWait: 0, banner: "", bannerT: 0, note: s.note
    };
  }

  function applyAct(state, ch) {
    var input = { up: false, down: false, left: false, right: false, action: false, confirm: false };
    if (ch === "U") input.up = true;
    else if (ch === "D") input.down = true;
    else if (ch === "L") input.left = true;
    else if (ch === "R") input.right = true;
    else if (ch === "A") input.action = true;
    state.hold = { up: 0, down: 0, left: 0, right: 0 };
    update(state, input);
  }

  function keyState(s) {
    var g = s.guards.map(function (x) { return x.x + "," + x.y + (x.asleep ? "z" : ""); }).join(";");
    return s.px + "," + s.py + "/" + (s.wine ? 1 : 0) + (s.visited ? "v" : "") + (s.wineAt ? "w" : "") + "/" + (s.moves % 2) + "/" + g;
  }

  function solve(id) {
    var start = create(id);
    var q = [{ state: start, path: "" }];
    var seen = {};
    seen[keyState(start)] = true;
    var acts = ["U", "D", "L", "R", "A"];
    var n = 0;
    var cur, a, next, k;
    while (q.length && n++ < 20000) {
      cur = q.shift();
      if (cur.state.won) return cur.path;
      if (cur.path.length > 110) continue;
      for (a = 0; a < acts.length; a++) {
        next = clone(cur.state);
        applyAct(next, acts[a]);
        if (next.lost) continue;
        k = keyState(next);
        if (seen[k]) continue;
        seen[k] = true;
        q.push({ state: next, path: cur.path + acts[a] });
      }
    }
    return null;
  }

  function playScript(id) {
    var path = solve(id);
    var state = create(id);
    var i;
    if (!path) return { id: id, won: false, lost: false, note: "no path" };
    for (i = 0; i < path.length && !state.won && !state.lost; i++) applyAct(state, path.charAt(i));
    return {
      id: id,
      won: !!state.won,
      lost: !!state.lost,
      note: state.note || (state.won ? "" : "short"),
      path: path.length,
      x: state.px,
      y: state.py
    };
  }

  function draw(ctx, state) {
    var size = 24;
    var ox = Math.floor((BoM.W - state.cols * size) / 2);
    var oy = 32;
    ctx.fillStyle = "#121826";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    ctx.fillStyle = "#f3ead7";
    ctx.fillRect(ox + state.cols * size - 36, 8, 3, 3);
    var y, x, ch, px, py;
    for (y = 0; y < state.rows; y++) {
      for (x = 0; x < state.cols; x++) {
        ch = state.grid[y][x];
        px = ox + x * size;
        py = oy + y * size;
        if (ch === "#") {
          if (BoM.Sprites) BoM.Sprites.tile(ctx, "night", px, py);
          ctx.fillStyle = "#2a241c";
          ctx.fillRect(px + 14, py, size - 14, size);
          ctx.fillRect(px, py + 14, size, size - 14);
        } else if (ch === "B") {
          ctx.fillStyle = "#1c2430";
          ctx.fillRect(px + 1, py + 1, size - 2, size - 2);
          ctx.fillStyle = "#1e3a28";
          ctx.fillRect(px + 2, py + 8, 20, 14);
          ctx.fillStyle = "#2f6a3a";
          ctx.fillRect(px + 4, py + 4, 16, 10);
          ctx.fillRect(px + 1, py + 8, 8, 8);
        } else if (ch === "T") {
          ctx.fillStyle = "#3a342c";
          ctx.fillRect(px + 1, py + 1, size - 2, size - 2);
          ctx.fillStyle = "#5a3a28";
          ctx.beginPath();
          ctx.moveTo(px + 2, py + 14);
          ctx.lineTo(px + 12, py + 2);
          ctx.lineTo(px + 22, py + 14);
          ctx.fill();
          ctx.fillStyle = "#e2b656";
          ctx.fillRect(px + 10, py + 12, 4, 8);
        } else {
          ctx.fillStyle = "#1c2430";
          ctx.fillRect(px + 1, py + 1, size - 2, size - 2);
          ctx.fillStyle = "#243044";
          ctx.fillRect(px + 2, py + size - 4, size - 4, 2);
        }
      }
    }
    if (state.wineAt) {
      ctx.fillStyle = "#8e2e2e";
      ctx.fillRect(ox + state.wineAt.x * size + 8, oy + state.wineAt.y * size + 8, 8, 10);
    }
    if (state.exitAt) {
      ctx.fillStyle = state.visited ? "#e2b656" : "#6e6458";
      ctx.fillRect(ox + state.exitAt.x * size + 6, oy + state.exitAt.y * size + 4, 4, 16);
      ctx.fillRect(ox + state.exitAt.x * size + 10, oy + state.exitAt.y * size + 6, 8, 6);
    }
    var i, g, face, vx, vy, k;
    for (i = 0; i < state.guards.length; i++) {
      g = state.guards[i];
      if (!g.asleep) {
        face = facing(g);
        var sx = face[0] === 0 ? 1 : 0;
        var sy = face[1] === 0 ? 1 : 0;
        ctx.fillStyle = "rgba(196,69,54,0.28)";
        vx = g.x;
        vy = g.y;
        for (k = 0; k < g.vision; k++) {
          vx += face[0];
          vy += face[1];
          if (tile(state, vx, vy) === "#") break;
          ctx.fillRect(ox + vx * size + 2, oy + vy * size + 2, size - 4, size - 4);
          if (k < 2) {
            ctx.fillRect(ox + (vx + sx) * size + 4, oy + (vy + sy) * size + 4, size - 8, size - 8);
            ctx.fillRect(ox + (vx - sx) * size + 4, oy + (vy - sy) * size + 4, size - 8, size - 8);
          }
        }
      }
      BoM.drawActor(ctx, ox + g.x * size + 1, oy + g.y * size + 1, g.asleep
        ? { sprite: "robber", robe: "#3a342c", hair: "#1a120c", skin: "#c48858", scale: 1.35 }
        : { sprite: "armor", robe: "#6b3a28", hair: "#1a120c", skin: "#c48858", helm: "#5a4632", scale: 1.35, walk: true, frame: state.time });
      if (g.asleep) BoM.drawText(ctx, "z", ox + g.x * size + 14, oy + g.y * size, "#f3ead7", 1);
    }
    BoM.drawActor(ctx, ox + state.px * size + 4, oy + state.py * size + 2, {
      sprite: "teancum", robe: "#1c2744", hair: "#2a1a10", skin: "#e6b48a", helm: "#8a8078", scale: 1.35, walk: true, frame: state.time
    });
    ctx.fillStyle = "rgba(12,10,16,0.82)";
    ctx.fillRect(0, 0, BoM.W, 20);
    BoM.drawText(ctx, state.objective, 8, 6, "#f3ead7", 1);
    if (state.needWine) BoM.drawText(ctx, state.wine ? "WINE" : "NO WINE", BoM.W - 52, 6, "#e2b656", 1);
    if (state.bannerT > 0 && state.banner) {
      var lines = BoM.wrap(state.banner, 42);
      ctx.fillStyle = "rgba(16,12,22,0.92)";
      ctx.fillRect(24, 24, BoM.W - 48, 8 + lines.length * 10);
      for (i = 0; i < lines.length; i++) BoM.drawText(ctx, lines[i], 32, 28 + i * 10, "#f3ead7", 1);
    }
    if (state.phase === "cleared") {
      ctx.fillStyle = "rgba(12,10,16,0.55)";
      ctx.fillRect(0, 0, BoM.W, BoM.H);
      BoM.drawTextCenter(ctx, "THE NIGHT IS QUIET", BoM.W / 2, 110, "#e2b656", 2);
      BoM.drawTextCenter(ctx, "Z TO CONTINUE", BoM.W / 2, 140, "#f3ead7", 1);
    }
  }

  BoM.Stealth = {
    create: create,
    update: update,
    draw: draw,
    simulate: playScript,
    current: null,
    start: function (id) {
      this.current = create(id);
      BoM.Audio.play(this.current.music || "night");
      return this.current;
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
