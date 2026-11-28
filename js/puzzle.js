/* Top-down herding. Sheep step away. Rivers, rocks, and pens shape the path. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  var STAGES = [
    [
      "########",
      "#@..S.P#",
      "#......#",
      "########"
    ],
    [
      "##########",
      "#@.......#",
      "###..S...#",
      "#P.......#",
      "##########"
    ],
    [
      "############",
      "#@.........#",
      "#..S.......#",
      "#~~~~=~~~~~#",
      "#..........#",
      "#....P.....#",
      "############"
    ],
    [
      "##########",
      "#@.......#",
      "#..S..S..#",
      "#........#",
      "#..P..P..#",
      "##########"
    ],
    [
      "##########",
      "#@S......#",
      "#........#",
      "##.R.#####",
      "###P######",
      "##########"
    ]
  ];

  function parse(rows) {
    var sheep = [];
    var rocks = [];
    var pens = [];
    var px = 1;
    var py = 1;
    var grid = rows.map(function (row) { return row.split(""); });
    var y, x, ch;
    for (y = 0; y < grid.length; y++) {
      for (x = 0; x < grid[y].length; x++) {
        ch = grid[y][x];
        if (ch === "@") { px = x; py = y; grid[y][x] = "."; }
        else if (ch === "S") { sheep.push({ x: x, y: y, safe: false }); grid[y][x] = "."; }
        else if (ch === "R") { rocks.push({ x: x, y: y }); grid[y][x] = "."; }
        else if (ch === "P") pens.push({ x: x, y: y });
      }
    }
    return { grid: grid, px: px, py: py, sheep: sheep, rocks: rocks, pens: pens, cols: grid[0].length, rows: grid.length };
  }

  function tile(state, x, y) {
    if (y < 0 || x < 0 || y >= state.rows || x >= state.cols) return "#";
    return state.grid[y][x];
  }

  function blockedTile(state, x, y) {
    var ch = tile(state, x, y);
    return ch === "#" || ch === "~";
  }

  function rockAt(state, x, y) {
    var i;
    for (i = 0; i < state.rocks.length; i++) if (state.rocks[i].x === x && state.rocks[i].y === y) return state.rocks[i];
    return null;
  }

  function sheepAt(state, x, y) {
    var i;
    for (i = 0; i < state.sheep.length; i++) if (state.sheep[i].x === x && state.sheep[i].y === y) return state.sheep[i];
    return null;
  }

  function occupied(state, x, y, ignore) {
    if (state.px === x && state.py === y && ignore !== "player") return true;
    if (rockAt(state, x, y) && ignore !== "rock") return true;
    if (sheepAt(state, x, y) && ignore !== "sheep") return true;
    return false;
  }

  function free(state, x, y, ignore) {
    if (blockedTile(state, x, y)) return false;
    if (occupied(state, x, y, ignore)) return false;
    return true;
  }

  function herd(state) {
    var order = state.sheep.filter(function (s) { return !s.safe; });
    order.sort(function (a, b) { return (b.y - a.y) || (b.x - a.x); });
    var i, s, dirs, best, bdist, ddx, ddy, nx, ny, dist, k;
    for (i = 0; i < order.length; i++) {
      s = order[i];
      if (Math.abs(s.x - state.px) + Math.abs(s.y - state.py) !== 1) continue;
      dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      best = null;
      bdist = -1;
      for (k = 0; k < dirs.length; k++) {
        nx = s.x + dirs[k][0];
        ny = s.y + dirs[k][1];
        if (!free(state, nx, ny, "sheep")) continue;
        dist = Math.abs(nx - state.px) + Math.abs(ny - state.py);
        var away = (dirs[k][0] !== 0 && dirs[k][0] === Math.sign(s.x - state.px)) ||
          (dirs[k][1] !== 0 && dirs[k][1] === Math.sign(s.y - state.py));
        var rank = dist * 2 + (away ? 1 : 0);
        if (rank > bdist) {
          bdist = rank;
          best = [nx, ny];
        }
      }
      if (best) {
        s.x = best[0];
        s.y = best[1];
      }
      if (tile(state, s.x, s.y) === "P") s.safe = true;
    }
  }

  function move(state, dx, dy) {
    var nx = state.px + dx;
    var ny = state.py + dy;
    if (blockedTile(state, nx, ny)) return false;
    var rock = rockAt(state, nx, ny);
    if (rock) {
      var bx = nx + dx;
      var by = ny + dy;
      if (!free(state, bx, by, "rock")) return false;
      rock.x = bx;
      rock.y = by;
    } else if (sheepAt(state, nx, ny)) return false;
    state.px = nx;
    state.py = ny;
    herd(state);
    return true;
  }

  function won(state) {
    var i;
    for (i = 0; i < state.sheep.length; i++) if (!state.sheep[i].safe) return false;
    return state.sheep.length > 0;
  }

  function cloneState(state) {
    return {
      grid: state.grid,
      cols: state.cols,
      rows: state.rows,
      px: state.px,
      py: state.py,
      pens: state.pens,
      sheep: state.sheep.map(function (s) { return { x: s.x, y: s.y, safe: s.safe }; }),
      rocks: state.rocks.map(function (r) { return { x: r.x, y: r.y }; })
    };
  }

  function keyOf(state) {
    var sheep = state.sheep.map(function (s) { return s.x + "," + s.y + (s.safe ? "!" : ""); }).join("|");
    var rocks = state.rocks.map(function (r) { return r.x + "," + r.y; }).join("|");
    return state.px + "," + state.py + "/" + sheep + "/" + rocks;
  }

  function solve(base) {
    var start = cloneState(base);
    var q = [{ state: start, path: "" }];
    var seen = {};
    seen[keyOf(start)] = true;
    var dirs = [[1, 0, "R"], [-1, 0, "L"], [0, 1, "D"], [0, -1, "U"]];
    var guard = 0;
    while (q.length && guard++ < 80000) {
      var cur = q.shift();
      if (won(cur.state)) return cur.path;
      if (cur.path.length > 48) continue;
      var d;
      for (d = 0; d < dirs.length; d++) {
        var next = cloneState(cur.state);
        if (!move(next, dirs[d][0], dirs[d][1])) continue;
        var k = keyOf(next);
        if (seen[k]) continue;
        seen[k] = true;
        q.push({ state: next, path: cur.path + dirs[d][2] });
      }
    }
    return null;
  }

  function create() {
    var stage = parse(STAGES[0]);
    stage.stageIndex = 0;
    stage.total = STAGES.length;
    stage.hold = { up: 0, down: 0, left: 0, right: 0 };
    stage.time = 0;
    stage.won = false;
    stage.lost = false;
    stage.phase = "play";
    stage.clearWait = 0;
    stage.name = "Gathering the Flocks";
    stage.objective = "Herd every sheep onto a pen.";
    stage.banner = "Stage 1. Sheep step away from you.";
    stage.bannerT = 120;
    stage.history = [];
    return stage;
  }

  function loadStage(state, index) {
    var next = parse(STAGES[index]);
    state.grid = next.grid;
    state.cols = next.cols;
    state.rows = next.rows;
    state.px = next.px;
    state.py = next.py;
    state.sheep = next.sheep;
    state.rocks = next.rocks;
    state.pens = next.pens;
    state.stageIndex = index;
    state.banner = "Stage " + (index + 1) + " of " + STAGES.length;
    state.bannerT = 90;
    state.history = [];
  }

  function snapHerd(state) {
    return {
      px: state.px,
      py: state.py,
      sheep: state.sheep.map(function (s) { return { x: s.x, y: s.y, safe: s.safe }; }),
      rocks: state.rocks.map(function (r) { return { x: r.x, y: r.y }; })
    };
  }

  function undoHerd(state) {
    if (!state.history || !state.history.length) return;
    var prev = state.history.pop();
    state.px = prev.px;
    state.py = prev.py;
    state.sheep = prev.sheep;
    state.rocks = prev.rocks;
  }

  function pointerStep(state, pointer) {
    if (!pointer) return null;
    var size = 26;
    var ox = Math.floor((BoM.W - state.cols * size) / 2);
    var oy = 36;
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

  function dirFrom(input, state) {
    var names = [["up", 0, -1], ["down", 0, 1], ["left", -1, 0], ["right", 1, 0]];
    var i, name, n;
    for (i = 0; i < names.length; i++) {
      name = names[i][0];
      if (input[name]) {
        n = (state.hold[name] || 0) + 1;
        state.hold[name] = n;
        if (n === 1 || (n > 12 && n % 5 === 0)) return [names[i][1], names[i][2]];
      } else state.hold[name] = 0;
    }
    return null;
  }

  function update(state, input) {
    if (!state || state.won || state.phase === "cleared") return;
    input = input || {};
    state.time++;
    if (state.bannerT > 0) state.bannerT--;
    if (input.reset) {
      loadStage(state, state.stageIndex);
      return;
    }
    if (input.undo) {
      undoHerd(state);
      return;
    }
    var d = pointerStep(state, input.pointer) || dirFrom(input, state);
    if (!d) return;
    var before = snapHerd(state);
    if (!move(state, d[0], d[1])) return;
    if (state.history) state.history.push(before);
    if (won(state)) {
      if (state.stageIndex + 1 >= STAGES.length) {
        state.won = true;
        state.phase = "cleared";
        state.clearWait = 0;
        BoM.Audio.sfx("win");
      } else {
        loadStage(state, state.stageIndex + 1);
        BoM.Audio.sfx("coin");
      }
    }
  }

  function simulate() {
    var state = create();
    var i, path, step, input, guard;
    for (i = 0; i < STAGES.length; i++) {
      if (i > 0) loadStage(state, i);
      path = solve(state);
      if (!path) return { id: "flocks", won: false, note: "no solution stage " + (i + 1) };
      for (step = 0; step < path.length; step++) {
        input = { up: false, down: false, left: false, right: false };
        var ch = path.charAt(step);
        if (ch === "U") input.up = true;
        if (ch === "D") input.down = true;
        if (ch === "L") input.left = true;
        if (ch === "R") input.right = true;
        state.hold = { up: 0, down: 0, left: 0, right: 0 };
        update(state, input);
      }
      if (state.stageIndex === i && !state.won) return { id: "flocks", won: false, note: "stuck stage " + (i + 1) };
    }
    guard = 0;
    while (!state.won && guard++ < 5) update(state, {});
    return { id: "flocks", won: !!state.won, note: state.won ? "" : "incomplete", stages: STAGES.length };
  }

  function draw(ctx, state) {
    var size = 26;
    var ox = Math.floor((BoM.W - state.cols * size) / 2);
    var oy = 36;
    ctx.fillStyle = "#1c2a22";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    var y, x, ch, px, py;
    for (y = 0; y < state.rows; y++) {
      for (x = 0; x < state.cols; x++) {
        ch = state.grid[y][x];
        px = ox + x * size;
        py = oy + y * size;
        if (ch === "#") ctx.fillStyle = "#4a4038";
        else if (ch === "~") ctx.fillStyle = "#1e4c78";
        else if (ch === "=") ctx.fillStyle = "#8a5a30";
        else if (ch === "P") ctx.fillStyle = "#c4a574";
        else ctx.fillStyle = (x + y) % 2 === 0 ? "#2f6a3a" : "#3a7a44";
        ctx.fillRect(px + 1, py + 1, size - 2, size - 2);
        if (ch === "#" && BoM.Sprites) {
          BoM.Sprites.tile(ctx, "stone", px + 1, py + 1);
          ctx.fillStyle = "#3a342c";
          ctx.fillRect(px + 16, py + 1, size - 17, size - 2);
          ctx.fillRect(px + 1, py + 16, size - 2, size - 17);
        }
        if (ch === "." || ch === " ") {
          ctx.fillStyle = "#3a8a48";
          ctx.fillRect(px + 4, py + 6, 2, 4);
          ctx.fillRect(px + 16, py + 14, 2, 3);
        }
        if (ch === "=") {
          ctx.fillStyle = "#6b4226";
          ctx.fillRect(px + 4, py + 8, size - 8, 3);
          ctx.fillRect(px + 4, py + 16, size - 8, 3);
        }
        if (ch === "~") {
          ctx.fillStyle = "rgba(255,255,255,0.25)";
          ctx.fillRect(px + 4, py + 8 + (state.time + x) % 8, 10, 2);
        }
        if (ch === "P") {
          ctx.fillStyle = "#6b4226";
          ctx.fillRect(px + 4, py + 18, size - 8, 4);
        }
      }
    }
    var i;
    for (i = 0; i < state.rocks.length; i++) {
      ctx.fillStyle = "#6e6458";
      ctx.fillRect(ox + state.rocks[i].x * size + 4, oy + state.rocks[i].y * size + 4, size - 8, size - 8);
    }
    for (i = 0; i < state.sheep.length; i++) {
      if (BoM.Sprites) BoM.Sprites.draw(ctx, "sheep", "idle", state.time, ox + state.sheep[i].x * size + 2, oy + state.sheep[i].y * size + 2, false, 1.35);
      else BoM.drawSheep(ctx, ox + state.sheep[i].x * size + 6, oy + state.sheep[i].y * size + 6);
    }
    BoM.drawActor(ctx, ox + state.px * size + 1, oy + state.py * size + 1, {
      sprite: "ammon", robe: "#3d5a40", hair: "#3a2414", skin: "#e0b48a", scale: 1.4, walk: true, frame: state.time
    });
    ctx.fillStyle = "rgba(12,10,16,0.8)";
    ctx.fillRect(0, 0, BoM.W, 22);
    BoM.drawText(ctx, state.objective, 8, 6, "#f3ead7", 1);
    BoM.drawText(ctx, (state.stageIndex + 1) + "/" + state.total, BoM.W - 36, 6, "#e2b656", 1);
    if (state.bannerT > 0) {
      ctx.fillStyle = "rgba(16,12,22,0.9)";
      ctx.fillRect(60, 24, 360, 16);
      BoM.drawTextCenter(ctx, state.banner, BoM.W / 2, 28, "#f3ead7", 1);
    }
    if (state.phase === "cleared") {
      ctx.fillStyle = "rgba(12,10,16,0.55)";
      ctx.fillRect(0, 0, BoM.W, BoM.H);
      BoM.drawTextCenter(ctx, "THE FLOCKS ARE IN", BoM.W / 2, 118, "#e2b656", 2);
      BoM.drawTextCenter(ctx, "Z TO CONTINUE", BoM.W / 2, 148, "#f3ead7", 1);
    }
  }

  BoM.PUZZLES = { flocks: { id: "flocks", name: "Gathering the Flocks", stages: STAGES.length } };
  BoM.Puzzle = {
    create: create,
    update: update,
    draw: draw,
    solve: solve,
    simulate: simulate,
    current: null,
    start: function () {
      this.current = create();
      BoM.Audio.play("herd");
      return this.current;
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
