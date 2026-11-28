/* Turn-based battles: player phase, enemy phase, ranges, forecast, a short clash. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  var COST = { ".": 1, "F": 2, "T": 1, "M": 99, "W": 99, "#": 99 };
  var DEF = { ".": 0, "F": 1, "T": 2, "M": 0, "W": 0, "#": 0 };
  var CELL = 26;
  var OX = 6;
  var OY = 26;

  function cloneUnit(u) {
    var made = {
      id: u.id, name: u.name, x: u.x, y: u.y, hp: u.hp, maxHp: u.maxHp || u.hp,
      atk: u.atk, def: u.def, mov: u.mov, range: u.range.slice(),
      miracle: u.miracle, leader: u.leader, boss: u.boss, acted: false, dead: false,
      side: u.side, role: u.role, ox: u.x, oy: u.y,
      march: u.march ? { x: u.march.x, y: u.march.y } : null,
      hold: !!u.hold,
      wpn: u.wpn || weaponOf(u.role),
      level: 1
    };
    var growth = BoM.Save && BoM.Save.data && BoM.Save.data.roster && BoM.Save.data.roster[u.id];
    if (growth && u.side === "player") {
      var bonusHp = Math.min(4, growth.hp || 0);
      var bonusAtk = Math.min(2, growth.atk || 0);
      var bonusDef = Math.min(2, growth.def || 0);
      made.hp += bonusHp;
      made.maxHp += bonusHp;
      made.atk += bonusAtk;
      made.def += bonusDef;
      made.level = growth.level || 1;
    }
    return made;
  }

  function weaponOf(role) {
    if (role === "archer" || role === "larcher") return "bow";
    if (role === "lamanite" || role === "robber") return "spear";
    return "sword";
  }

  function create(id) {
    var def = BoM.BATTLES[id];
    if (!def) throw new Error("missing battle " + id);
    var units = [];
    var pending = [];
    def.units.forEach(function (u) {
      if (u.arrive) pending.push(u);
      else units.push(cloneUnit(u));
    });
    var first = null;
    for (var i = 0; i < units.length; i++) if (units[i].side === "player") { first = units[i]; break; }
    return {
      id: id,
      def: def,
      name: def.name,
      objective: def.objective,
      terrain: def.terrain,
      cols: def.cols,
      rows: def.rows,
      units: units,
      pending: pending,
      goal: def.goal || { type: "boss" },
      phase: "player",
      turn: 1,
      mode: "browse",
      sel: null,
      cursor: { x: first ? first.x : 0, y: first ? first.y : 0 },
      range: [],
      hold: { up: 0, down: 0, left: 0, right: 0 },
      fast: false,
      anim: null,
      won: false,
      lost: false,
      banner: "Player phase",
      bannerT: 70,
      clearWait: 0,
      enemyTimer: 0,
      time: 0
    };
  }

  function key(x, y) { return x + "," + y; }

  function terrainChar(state, x, y) {
    if (y < 0 || x < 0 || y >= state.rows || x >= state.cols) return "#";
    return state.terrain[y].charAt(x);
  }

  function occupied(state, x, y, ignoreId) {
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.dead || u.id === ignoreId) continue;
      if (u.x === x && u.y === y) return u;
    }
    return null;
  }

  function unitById(state, id) {
    for (var i = 0; i < state.units.length; i++) if (state.units[i].id === id) return state.units[i];
    return null;
  }

  function alive(state, side) {
    var out = [];
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (!u.dead && (!side || u.side === side)) out.push(u);
    }
    return out;
  }

  function reachable(state, unit) {
    var best = {};
    var startKey = key(unit.x, unit.y);
    best[startKey] = 0;
    var q = [{ x: unit.x, y: unit.y, c: 0 }];
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      q.sort(function (a, b) { return a.c - b.c; });
      var cur = q.shift();
      if (cur.c !== best[key(cur.x, cur.y)]) continue;
      for (var i = 0; i < dirs.length; i++) {
        var nx = cur.x + dirs[i][0];
        var ny = cur.y + dirs[i][1];
        if (nx < 0 || ny < 0 || nx >= state.cols || ny >= state.rows) continue;
        var step = COST[terrainChar(state, nx, ny)] || 99;
        if (step >= 50) continue;
        if (occupied(state, nx, ny, unit.id)) continue;
        var nc = cur.c + step;
        if (nc > unit.mov) continue;
        var k = key(nx, ny);
        if (best[k] !== undefined && best[k] <= nc) continue;
        best[k] = nc;
        q.push({ x: nx, y: ny, c: nc });
      }
    }
    var tiles = [];
    for (var ks in best) {
      var parts = ks.split(",");
      tiles.push({ x: parseInt(parts[0], 10), y: parseInt(parts[1], 10), cost: best[ks] });
    }
    return tiles;
  }

  function inRangeTiles(range, x, y) {
    for (var i = 0; i < range.length; i++) if (range[i].x === x && range[i].y === y) return true;
    return false;
  }

  function targetsFrom(state, unit, x, y) {
    var out = [];
    for (var i = 0; i < state.units.length; i++) {
      var o = state.units[i];
      if (o.dead || o.side === unit.side) continue;
      var dist = Math.abs(o.x - x) + Math.abs(o.y - y);
      if (dist >= unit.range[0] && dist <= unit.range[1]) out.push(o);
    }
    return out;
  }

  function advantage(a, b) {
    var beats = { sword: "spear", spear: "bow", bow: "sword" };
    if (!a || !b) return 0;
    if (beats[a] === b) return 1;
    if (beats[b] === a) return -1;
    return 0;
  }

  function hashId(id) {
    var n = 0;
    var s = String(id || "");
    var i;
    for (i = 0; i < s.length; i++) n = (n * 33 + s.charCodeAt(i)) >>> 0;
    return n;
  }

  function roll100(state, a, b, salt) {
    var n = (((state.turn || 1) * 131) + hashId(a && a.id) * 17 + hashId(b && b.id) * 9 + salt * 97) >>> 0;
    state.rolls = (state.rolls || 0) + 1;
    n = (n + state.rolls * 53) >>> 0;
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n % 100;
  }

  function combat(state, att, def, ax, ay) {
    var td = DEF[terrainChar(state, def.x, def.y)] || 0;
    var adv = advantage(att.wpn, def.wpn);
    var dmg = Math.max(1, att.atk - def.def - td + adv);
    var hit = Math.max(55, Math.min(99, 78 + (att.atk - def.def - td) * 2 + adv * 10));
    var crit = Math.max(3, Math.min(30, 6 + (adv > 0 ? 6 : 0)));
    var dist = Math.abs(ax - def.x) + Math.abs(ay - def.y);
    var counter = 0;
    var counterHit = 0;
    var counterCrit = 0;
    var canCounter = dist >= def.range[0] && dist <= def.range[1];
    if (canCounter) {
      var td2 = DEF[terrainChar(state, ax, ay)] || 0;
      var adv2 = advantage(def.wpn, att.wpn);
      counter = Math.max(1, def.atk - att.def - td2 + adv2);
      counterHit = Math.max(45, Math.min(99, 74 + (def.atk - att.def - td2) * 2 + adv2 * 10));
      counterCrit = Math.max(2, Math.min(25, 5 + (adv2 > 0 ? 5 : 0)));
    }
    return {
      dmg: dmg, counter: counter, canCounter: canCounter, td: td, adv: adv,
      hit: hit, crit: crit, counterHit: counterHit, counterCrit: counterCrit
    };
  }

  function resolveRoll(state, att, def, res, salt) {
    var hitRoll = roll100(state, att, def, salt);
    var critRoll = roll100(state, att, def, salt + 1);
    var miss = hitRoll >= res.hit;
    var crit = !miss && critRoll < res.crit;
    return { miss: miss, crit: crit, dealt: miss ? 0 : (crit ? res.dmg * 2 : res.dmg) };
  }

  function applyDamage(u, dmg) {
    if (u.miracle) u.hp = Math.max(1, u.hp - dmg);
    else u.hp -= dmg;
    if (u.hp <= 0) {
      u.hp = 0;
      u.dead = true;
    }
  }

  function cleanup(state) {
    if (state.won || state.lost) return;
    var players = alive(state, "player");
    var enemies = alive(state, "enemy");
    var leader = null;
    var boss = null;
    var i;
    var g = state.goal || { type: "boss" };
    for (i = 0; i < state.units.length; i++) {
      if (state.units[i].leader && state.units[i].side === "player") leader = state.units[i];
      if (state.units[i].boss) boss = state.units[i];
    }
    if (leader && leader.dead) state.lost = true;
    else if (!players.length) state.lost = true;
    if (state.lost) return;
    if (g.type === "boss" && ((boss && boss.dead) || !enemies.length)) state.won = true;
    else if (g.type === "rout" && !enemies.length) state.won = true;
    else if (g.type === "intercept") {
      if (boss && boss.dead) state.won = true;
      else if (boss && boss.x === g.x && boss.y === g.y) state.lost = true;
    } else if (g.type === "seize") {
      for (i = 0; i < players.length; i++) {
        if (players[i].x === g.x && players[i].y === g.y) state.won = true;
      }
    } else if (g.type === "escort") {
      var escort = unitById(state, g.unit);
      if (!escort || escort.dead) state.lost = true;
      else if (escort.x === g.x && escort.y === g.y) state.won = true;
    }
  }

  function resolveAttack(state, att, def) {
    var res = combat(state, att, def, att.x, att.y);
    att.acted = true;
    var blow = resolveRoll(state, att, def, res, 1);
    var answer = { miss: true, crit: false, dealt: 0 };
    if (state.fast) {
      if (blow.dealt > 0) applyDamage(def, blow.dealt);
      if (def.hp > 0 && res.canCounter) {
        answer = resolveRoll(state, def, att, { hit: res.counterHit, crit: res.counterCrit, dmg: res.counter }, 3);
        if (answer.dealt > 0) applyDamage(att, answer.dealt);
      }
      cleanup(state);
      if (!blow.miss) {
        BoM.Audio.sfx("hit");
        if (BoM.fx) BoM.fx.shake = blow.crit ? 7 : 4;
      }
    } else {
      state.anim = {
        att: att.id,
        def: def.id,
        dmg: res.dmg,
        counter: res.counter,
        canCounter: res.canCounter,
        blow: blow,
        answer: null,
        res: res,
        frame: 0,
        applied: false
      };
    }
  }

  function decide(state, unit) {
    var tiles = reachable(state, unit);
    var best = { score: 40, act: { type: "wait" } };
    var protect = unit.leader && unit.side === "player";
    var g = state.goal || { type: "boss" };
    var escorting = g.type === "escort" && unit.id === g.unit;
    var i, t, targets, k, res, score, ne, dist, nd;
    for (i = 0; i < tiles.length; i++) {
      t = tiles[i];
      targets = targetsFrom(state, unit, t.x, t.y);
      if (escorting) {
        var ed = Math.abs(t.x - g.x) + Math.abs(t.y - g.y);
        score = ed === 0 ? 900 : 320 - ed * 14;
        var stepAct = (t.x === unit.x && t.y === unit.y) ? { type: "wait" } : { type: "move", x: t.x, y: t.y };
        if (score > best.score) best = { score: score, act: stepAct };
      } else if (!targets.length) {
        ne = null;
        nd = 999;
        var foes = alive(state, unit.side === "player" ? "enemy" : "player");
        for (k = 0; k < foes.length; k++) {
          dist = Math.abs(foes[k].x - t.x) + Math.abs(foes[k].y - t.y);
          if (dist < nd) { nd = dist; ne = foes[k]; }
        }
        var wounded = unit.hp * 2 <= unit.maxHp && !unit.leader && g.type !== "seize" && g.type !== "escort";
        score = wounded ? (nd + 10) : (70 - nd);
        if (t.x === unit.x && t.y === unit.y) score = wounded ? score : 40;
        if (g.type === "survive" && unit.side === "player" && terrainChar(state, t.x, t.y) === "T") score += 28;
        if (protect) score -= 25;
        if (unit.hold && !(t.x === unit.x && t.y === unit.y)) score -= 90;
        if (unit.march) score = 240 - (Math.abs(t.x - unit.march.x) + Math.abs(t.y - unit.march.y)) * 16;
        if (g.type === "seize" && unit.side === "player") {
          var gd = Math.abs(t.x - g.x) + Math.abs(t.y - g.y);
          score += gd === 0 ? 420 : (80 - gd * 5);
        }
        if (score > best.score) best = { score: score, act: { type: t.x === unit.x && t.y === unit.y ? "wait" : "move", x: t.x, y: t.y } };
      } else if (!unit.march) {
        for (k = 0; k < targets.length; k++) {
          res = combat(state, unit, targets[k], t.x, t.y);
          var kill = !targets[k].miracle && targets[k].hp - res.dmg <= 0;
          score = 150 + Math.round(res.dmg * (res.hit / 100) * 12) + (kill ? 55 : 0) + Math.max(0, 10 - targets[k].hp) * 3 - Math.round(res.counter * (res.counterHit / 100) * 6);
          if (targets[k].leader || targets[k].boss) score += 18;
          if (protect && res.counter >= Math.ceil(unit.hp * 0.45)) score -= 200;
          if (g.type === "seize" && unit.side === "player") {
            var gd2 = Math.abs(t.x - g.x) + Math.abs(t.y - g.y);
            if (gd2 === 0) score += 500;
          }
          if (score > best.score) {
            best = { score: score, act: { type: "attack", x: t.x, y: t.y, target: targets[k].id } };
          }
        }
      } else {
        var md = Math.abs(t.x - unit.march.x) + Math.abs(t.y - unit.march.y);
        var marchScore = 200 - md * 18;
        if (marchScore > best.score) best = { score: marchScore, act: { type: "move", x: t.x, y: t.y } };
        for (k = 0; k < targets.length; k++) {
          res = combat(state, unit, targets[k], t.x, t.y);
          score = 170 + res.dmg * 8;
          if (targets[k].x === unit.march.x && targets[k].y === unit.march.y) score += 40;
          if (score > best.score) best = { score: score, act: { type: "attack", x: t.x, y: t.y, target: targets[k].id } };
        }
      }
    }
    return best.act;
  }

  function perform(state, unit, act) {
    if (!act || act.type === "wait") {
      unit.acted = true;
      return;
    }
    unit.x = act.x;
    unit.y = act.y;
    if (act.type === "attack") {
      var target = unitById(state, act.target);
      if (target && !target.dead) resolveAttack(state, unit, target);
      else unit.acted = true;
    } else {
      unit.acted = true;
    }
    cleanup(state);
  }

  function placeArrivals(state) {
    var still = [];
    var i, u, c, nx, ny, found;
    for (i = 0; i < state.pending.length; i++) {
      u = state.pending[i];
      if (u.arrive > state.turn) { still.push(u); continue; }
      c = cloneUnit(u);
      if (occupied(state, c.x, c.y, null) || (COST[terrainChar(state, c.x, c.y)] || 1) >= 50) {
        found = false;
        for (ny = 0; ny < state.rows && !found; ny++) {
          for (nx = 0; nx < state.cols && !found; nx++) {
            if (!occupied(state, nx, ny, null) && (COST[terrainChar(state, nx, ny)] || 1) < 50) {
              c.x = nx;
              c.y = ny;
              found = true;
            }
          }
        }
      }
      state.units.push(c);
      if (u.arriveNote) {
        state.banner = u.arriveNote;
        state.bannerT = 80;
      }
    }
    state.pending = still;
  }

  function beginPhase(state, phase) {
    state.phase = phase;
    state.mode = "browse";
    state.sel = null;
    state.range = [];
    var i;
    for (i = 0; i < state.units.length; i++) state.units[i].acted = false;
    if (phase === "player") {
      state.turn += 1;
      state.banner = "Player phase";
      placeArrivals(state);
      if (state.goal && state.goal.type === "survive" && state.turn > state.goal.turns) state.won = true;
    } else {
      state.banner = "Enemy phase";
      state.enemyTimer = state.fast ? 0 : 18;
    }
    state.bannerT = 60;
  }

  function allActed(state, side) {
    var list = alive(state, side);
    for (var i = 0; i < list.length; i++) if (!list[i].acted) return false;
    return true;
  }

  function nextEnemy(state) {
    var list = alive(state, "enemy");
    for (var i = 0; i < list.length; i++) if (!list[i].acted) return list[i];
    return null;
  }

  function moveCursor(state, dx, dy) {
    state.cursor.x = BoM.clamp(state.cursor.x + dx, 0, state.cols - 1);
    state.cursor.y = BoM.clamp(state.cursor.y + dy, 0, state.rows - 1);
    BoM.Audio.sfx("cursor");
  }

  function holdDir(state, input, name, dx, dy) {
    if (input[name]) {
      state.hold[name] = (state.hold[name] || 0) + 1;
      if (state.hold[name] === 1 || (state.hold[name] > 12 && state.hold[name] % 4 === 0)) moveCursor(state, dx, dy);
    } else state.hold[name] = 0;
  }

  function clearSel(state) {
    state.sel = null;
    state.mode = "browse";
    state.range = [];
  }

  function onConfirm(state) {
    var c = state.cursor;
    if (state.mode === "browse") {
      var u = occupied(state, c.x, c.y, null);
      if (u && u.side === "player" && !u.acted && !u.dead) {
        state.sel = u.id;
        state.mode = "move";
        u.ox = u.x;
        u.oy = u.y;
        state.range = reachable(state, u);
        BoM.Audio.sfx("confirm");
      }
      return;
    }
    if (state.mode === "move") {
      var unit = unitById(state, state.sel);
      if (!unit) { clearSel(state); return; }
      if (!inRangeTiles(state.range, c.x, c.y)) { BoM.Audio.sfx("cancel"); return; }
      if (occupied(state, c.x, c.y, unit.id)) { BoM.Audio.sfx("cancel"); return; }
      unit.x = c.x;
      unit.y = c.y;
      state.mode = "act";
      state.range = [];
      BoM.Audio.sfx("confirm");
      return;
    }
    if (state.mode === "act") {
      var actor = unitById(state, state.sel);
      if (!actor) { clearSel(state); return; }
      var foe = occupied(state, c.x, c.y, null);
      var can = foe && targetsFrom(state, actor, actor.x, actor.y).some(function (t) { return t.id === foe.id; });
      if (can) {
        resolveAttack(state, actor, foe);
        clearSel(state);
        return;
      }
      actor.acted = true;
      clearSel(state);
      BoM.Audio.sfx("confirm");
    }
  }

  function tileFromPoint(state, x, y) {
    var ox = OX - (state.panX || 0);
    var oy = OY - (state.panY || 0);
    var tx = Math.floor((x - ox) / CELL);
    var ty = Math.floor((y - oy) / CELL);
    if (tx < 0 || ty < 0 || tx >= state.cols || ty >= state.rows) return null;
    return { x: tx, y: ty };
  }

  function handleTap(state, tx, ty) {
    var same = state.cursor.x === tx && state.cursor.y === ty;
    state.cursor.x = tx;
    state.cursor.y = ty;
    if (state.mode === "browse") {
      var u = occupied(state, tx, ty, null);
      if (u && u.side === "player" && !u.acted && !u.dead) onConfirm(state);
      else BoM.Audio.sfx("cursor");
      return;
    }
    if (state.mode === "move") {
      if (inRangeTiles(state.range, tx, ty) && !occupied(state, tx, ty, state.sel)) onConfirm(state);
      else BoM.Audio.sfx("cursor");
      return;
    }
    if (state.mode === "act") {
      var actor = unitById(state, state.sel);
      var foe = occupied(state, tx, ty, null);
      var can = actor && foe && targetsFrom(state, actor, actor.x, actor.y).some(function (t) { return t.id === foe.id; });
      if (can && same) onConfirm(state);
      else BoM.Audio.sfx("cursor");
    }
  }

  function pressAttack(state) {
    if (state.mode === "browse" || state.mode === "move") { onConfirm(state); return; }
    if (state.mode !== "act") return;
    var actor = unitById(state, state.sel);
    if (!actor) return;
    var foe = occupied(state, state.cursor.x, state.cursor.y, null);
    var can = foe && targetsFrom(state, actor, actor.x, actor.y).some(function (t) { return t.id === foe.id; });
    if (can) { onConfirm(state); return; }
    var tgs = targetsFrom(state, actor, actor.x, actor.y);
    if (tgs.length) {
      state.cursor.x = tgs[0].x;
      state.cursor.y = tgs[0].y;
      BoM.Audio.sfx("cursor");
    }
  }

  function pressWait(state) {
    if (state.mode !== "act") return;
    var actor = unitById(state, state.sel);
    if (!actor) return;
    actor.acted = true;
    clearSel(state);
    BoM.Audio.sfx("confirm");
  }

  function onCancel(state) {
    if (state.mode === "act") {
      var u = unitById(state, state.sel);
      if (u) { u.x = u.ox; u.y = u.oy; }
      state.mode = "move";
      if (u) state.range = reachable(state, u);
      BoM.Audio.sfx("cancel");
      return;
    }
    if (state.mode === "move") {
      var unit = unitById(state, state.sel);
      if (unit) { unit.x = unit.ox; unit.y = unit.oy; }
      clearSel(state);
      BoM.Audio.sfx("cancel");
    }
  }

  function tickAnim(state, input) {
    var a = state.anim;
    a.frame += 1;
    var strike = a.frame >= 16 || (input && input.confirm && a.frame > 4);
    if (strike && !a.applied) {
      var att = unitById(state, a.att);
      var def = unitById(state, a.def);
      if (def && a.blow && a.blow.dealt > 0) applyDamage(def, a.blow.dealt);
      if (def && def.hp > 0 && a.canCounter && att) {
        a.answer = resolveRoll(state, def, att, { hit: a.res.counterHit, crit: a.res.counterCrit, dmg: a.counter }, 3);
        if (a.answer.dealt > 0) applyDamage(att, a.answer.dealt);
      }
      a.applied = true;
      cleanup(state);
      if (a.blow && !a.blow.miss) {
        BoM.Audio.sfx("hit");
        if (BoM.fx) BoM.fx.shake = a.blow.crit ? 7 : 4;
      }
      if (state.hitPause != null) state.hitPause = 6;
    }
    if (a.frame > 64 || (input && input.confirm && a.applied)) state.anim = null;
  }

  function update(state, input) {
    if (!state) return;
    input = input || {};
    state.time += 1;
    if (state.bannerT > 0) state.bannerT -= 1;
    if (state.anim) {
      if (input.pointer && input.pointer.type === "tap") input.confirm = true;
      tickAnim(state, input);
      return;
    }
    if (state.won) {
      if (state.phase !== "cleared") {
        state.phase = "cleared";
        state.clearWait = 0;
        BoM.Audio.sfx("win");
      }
      return;
    }
    if (state.lost) return;
    if (state.phase === "enemy") {
      if (state.enemyTimer > 0) { state.enemyTimer -= 1; return; }
      var eu = nextEnemy(state);
      if (!eu) { beginPhase(state, "player"); return; }
      perform(state, eu, decide(state, eu));
      state.enemyTimer = state.fast ? 0 : 12;
      return;
    }
    /* player phase */
    if (input.pointer && input.pointer.type === "tap") {
      var tapped = tileFromPoint(state, input.pointer.x, input.pointer.y);
      if (tapped) handleTap(state, tapped.x, tapped.y);
    }
    if (input.attack) pressAttack(state);
    if (input.wait) pressWait(state);
    holdDir(state, input, "up", 0, -1);
    holdDir(state, input, "down", 0, 1);
    holdDir(state, input, "left", -1, 0);
    holdDir(state, input, "right", 1, 0);
    if (input.confirm) onConfirm(state);
    else if (input.cancel) onCancel(state);
    else if (input.endPhase) {
      if (state.mode !== "browse") onCancel(state);
      var list = alive(state, "player");
      for (var i = 0; i < list.length; i++) list[i].acted = true;
      beginPhase(state, "enemy");
      return;
    }
    if (state.mode === "browse" && allActed(state, "player")) beginPhase(state, "enemy");
  }

  function simulate(id) {
    var state = create(id);
    state.fast = true;
    var guard = 0;
    while (!state.won && !state.lost && guard++ < 80) {
      if (state.phase === "player") {
        var list = alive(state, "player");
        var i;
        for (i = 0; i < list.length; i++) {
          if (list[i].acted || list[i].dead) continue;
          perform(state, list[i], decide(state, list[i]));
          if (state.won || state.lost) break;
        }
        if (!state.won && !state.lost) beginPhase(state, "enemy");
      } else {
        var foes = alive(state, "enemy");
        for (i = 0; i < foes.length; i++) {
          if (foes[i].acted || foes[i].dead) continue;
          perform(state, foes[i], decide(state, foes[i]));
          if (state.won || state.lost) break;
        }
        if (!state.won && !state.lost) beginPhase(state, "player");
      }
    }
    return { id: id, won: !!state.won, lost: !!state.lost, turns: state.turn, guard: guard };
  }

  function roleStyle(role) {
    var map = {
      moroni: { robe: "#243e6a", hair: "#3a2414", skin: "#e0b090", trim: "#e2b656", cape: "#6b2430", helm: "#e2b656", sword: true },
      soldier: { robe: "#2c4c6e", hair: "#2a1a10", skin: "#e6b48a", helm: "#c0c6d0", sword: true },
      archer: { robe: "#2f6a3a", hair: "#2a1a10", skin: "#e6b48a", bow: true },
      youth: { robe: "#f3ead7", hair: "#3a2414", skin: "#e6b48a", trim: "#e2b656" },
      helaman: { robe: "#f3ead7", hair: "#c8c0b0", skin: "#e0b48a", beard: true, trim: "#e2b656" },
      lamanite: { robe: "#6b3a28", hair: "#1a120c", skin: "#c48858", sword: true },
      larcher: { robe: "#6b3a28", hair: "#1a120c", skin: "#c48858", bow: true },
      lcaptain: { robe: "#8e2e2e", hair: "#1a120c", skin: "#c48858", helm: "#d4a84b", cape: "#4a1820", sword: true },
      gid: { robe: "#243e6a", hair: "#3a2414", skin: "#e0b090", helm: "#d4a84b", sword: true, cape: "#1c2744" },
      robber: { robe: "#3a2a28", hair: "#1a120c", skin: "#c48858", trim: "#6b4226" },
      giddianhi: { robe: "#2a1a14", hair: "#1a120c", skin: "#c48858", helm: "#e2b656", cape: "#5a2428", sword: true },
      lehi: { robe: "#243e6a", hair: "#3a2414", skin: "#e0b090", helm: "#d0d5de", sword: true, cape: "#6b2430" },
      teancum: { robe: "#1c2744", hair: "#2a1a10", skin: "#e6b48a", helm: "#8a8078", sword: true },
      pahoran: { robe: "#f3ead7", hair: "#c8c0b0", skin: "#e0b48a", beard: true, trim: "#e2b656" },
      moronihah: { robe: "#2c4c6e", hair: "#3a2414", skin: "#e6b48a", helm: "#c0c6d0", sword: true },
      zerahemnah: { robe: "#6b2a2a", hair: "#1a120c", skin: "#c48858", helm: "#e2b656", cape: "#4a1820", sword: true },
      kingman: { robe: "#5a2428", hair: "#2a1a10", skin: "#e0b090", trim: "#e2b656", sword: true },
      coriantumr: { robe: "#3a2a28", hair: "#1a120c", skin: "#c48858", helm: "#d4a84b", cape: "#2a1a14", sword: true },
      mormon: { robe: "#3d4e73", hair: "#d8d0c4", skin: "#e0b48a", beard: true, plates: true }
    };
    return map[role] || map.soldier;
  }

  function cellColor(ch) {
    if (ch === "T") return "#8d7a52";
    if (ch === "F") return "#2c5a34";
    if (ch === "W") return "#245070";
    if (ch === "M") return "#4a4038";
    return "#6a8f4e";
  }

  function draw(ctx, state) {
    if (!state) return;
    var viewX = OX - (state.panX || 0);
    var viewY = OY - (state.panY || 0);
    ctx.fillStyle = "#1a2430";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 322, BoM.H);
    ctx.clip();
    var y, x, ch, px, py;
    for (y = 0; y < state.rows; y++) {
      for (x = 0; x < state.cols; x++) {
        ch = state.terrain[y].charAt(x);
        px = viewX + x * CELL;
        py = viewY + y * CELL;
        ctx.fillStyle = cellColor(ch);
        ctx.fillRect(px, py, CELL - 1, CELL - 1);
        if (ch === "T") {
          ctx.fillStyle = "#d8d2c4";
          ctx.fillRect(px + 2, py + 4, CELL - 6, 3);
        } else if (ch === "F") {
          ctx.fillStyle = "#17361e";
          ctx.fillRect(px + 8, py + 6, 4, 10);
          ctx.fillStyle = "#1e4a28";
          ctx.fillRect(px + 4, py + 4, 12, 6);
        } else if (ch === "W") {
          ctx.fillStyle = "rgba(255,255,255,0.2)";
          ctx.fillRect(px, py + ((state.time + x) % 8), CELL - 1, 2);
        }
        if (state.goal && state.goal.x === x && state.goal.y === y) {
          ctx.strokeStyle = "#e2b656";
          ctx.strokeRect(px + 1.5, py + 1.5, CELL - 4, CELL - 4);
        }
      }
    }
    var i;
    if (state.mode === "move") {
      for (i = 0; i < state.range.length; i++) {
        var tile = state.range[i];
        ctx.fillStyle = "rgba(120,170,220,0.45)";
        ctx.fillRect(viewX + tile.x * CELL, viewY + tile.y * CELL, CELL - 1, CELL - 1);
      }
    }
    if (state.mode === "act" && state.sel) {
      var actor = unitById(state, state.sel);
      if (actor) {
        var tgs = targetsFrom(state, actor, actor.x, actor.y);
        for (i = 0; i < tgs.length; i++) {
          ctx.fillStyle = "rgba(196,69,54,0.45)";
          ctx.fillRect(viewX + tgs[i].x * CELL, viewY + tgs[i].y * CELL, CELL - 1, CELL - 1);
        }
      }
    }
    for (i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.dead) continue;
      var sx = viewX + u.x * CELL + 6;
      var sy = viewY + u.y * CELL + 6;
      var dim = u.acted && state.phase === "player" && u.side === "player";
      ctx.globalAlpha = dim ? 0.55 : 1;
      var style = roleStyle(u.role);
      style.scale = 1;
      style.role = u.role;
      style.frame = state.time;
      BoM.drawActor(ctx, sx, sy, style);
      ctx.globalAlpha = 1;
      var bw = CELL - 8;
      var bhx = viewX + u.x * CELL + 3;
      var bhy = viewY + u.y * CELL + 1;
      ctx.fillStyle = "#1a1420";
      ctx.fillRect(bhx, bhy, bw, 3);
      ctx.fillStyle = u.side === "player" ? "#7dba6a" : "#c44536";
      ctx.fillRect(bhx, bhy, Math.max(0, Math.round(bw * (u.hp / u.maxHp))), 3);
    }
    if (Math.floor(state.time / 8) % 2 === 0 || state.mode !== "browse") {
      ctx.strokeStyle = "#f3ead7";
      ctx.strokeRect(viewX + state.cursor.x * CELL + 0.5, viewY + state.cursor.y * CELL + 0.5, CELL - 2, CELL - 2);
    }
    ctx.restore();
    drawPanel(ctx, state);
    if (state.anim) drawAnim(ctx, state);
    if (state.phase === "cleared") {
      ctx.fillStyle = "rgba(12,10,16,0.55)";
      ctx.fillRect(0, 0, BoM.W, BoM.H);
      BoM.drawTextCenter(ctx, "THE FIELD IS QUIET", BoM.W / 2, 110, BoM.COL.gold, 2);
      BoM.drawTextCenter(ctx, "Z TO CONTINUE", BoM.W / 2, 140, BoM.COL.cream, 1);
    }
  }

  function drawPanel(ctx, state) {
    ctx.fillStyle = "#140f1c";
    ctx.fillRect(324, 0, 156, BoM.H);
    ctx.fillStyle = "#e2b656";
    ctx.fillRect(324, 0, 2, BoM.H);
    BoM.drawText(ctx, state.phase === "enemy" ? "ENEMY PHASE" : "PLAYER PHASE", 332, 6, BoM.COL.gold, 1);
    var turnLine = "Turn " + state.turn;
    if (state.goal && state.goal.type === "survive") turnLine += " / " + state.goal.turns;
    BoM.drawText(ctx, turnLine, 332, 16, BoM.COL.dim, 1);
    var lines = BoM.wrap(state.objective, 22);
    var i;
    for (i = 0; i < lines.length && i < 3; i++) BoM.drawText(ctx, lines[i], 332, 30 + i * 9, BoM.COL.cream, 1);
    var focus = null;
    if (state.sel) focus = unitById(state, state.sel);
    if (!focus) focus = occupied(state, state.cursor.x, state.cursor.y, null);
    var y0 = 64;
    if (focus && !focus.dead) {
      BoM.drawText(ctx, focus.name, 332, y0, BoM.COL.gold, 1);
      var info = [
        "HP " + focus.hp + "/" + focus.maxHp,
        "ATK " + focus.atk + "  DEF " + focus.def,
        "MOV " + focus.mov + "  RNG " + focus.range[0] + "-" + focus.range[1],
        "Ground +" + (DEF[terrainChar(state, focus.x, focus.y)] || 0) + " def"
      ];
      if (focus.miracle) info.push("Preserved");
      if (focus.leader) info.push(focus.side === "player" ? "Must live" : "Commander");
      info.push(focus.wpn + (focus.level > 1 ? "  Lv " + focus.level : ""));
      for (i = 0; i < info.length; i++) BoM.drawText(ctx, info[i], 332, y0 + 12 + i * 9, BoM.COL.cream, 1);
    }
    if (state.mode === "act" && state.sel) {
      var actor = unitById(state, state.sel);
      var foe = occupied(state, state.cursor.x, state.cursor.y, null);
      if (actor && foe && foe.side !== actor.side && !foe.dead) {
        var legal = targetsFrom(state, actor, actor.x, actor.y).some(function (t) { return t.id === foe.id; });
        if (legal) {
          var fc = combat(state, actor, foe, actor.x, actor.y);
          var fy = 168;
          ctx.fillStyle = "#1c2436";
          ctx.fillRect(330, fy - 4, 144, 74);
          BoM.drawText(ctx, "FORECAST", 336, fy, BoM.COL.gold, 1);
          BoM.drawText(ctx, "Hit " + fc.hit + "%  Crit " + fc.crit + "%", 336, fy + 12, BoM.COL.cream, 1);
          BoM.drawText(ctx, "Dmg " + fc.dmg + (fc.adv > 0 ? " ADV" : fc.adv < 0 ? " DIS" : ""), 336, fy + 22, BoM.COL.cream, 1);
          BoM.drawText(ctx, fc.canCounter ? "Counter " + fc.counter : "No counter", 336, fy + 32, BoM.COL.cream, 1);
          if (foe.miracle && foe.hp - fc.dmg <= 1) BoM.drawText(ctx, "They are preserved", 336, fy + 34, BoM.COL.gold, 1);
        }
      }
    }
    var help = state.mode === "move" ? "Tap a blue tile" : state.mode === "act" ? "Tap a foe again" : "Tap one of yours";
    BoM.drawText(ctx, help, 332, 250, BoM.COL.dim, 1);
    if (state.bannerT > 0) {
      ctx.fillStyle = "rgba(20,15,28,0.85)";
      ctx.fillRect(40, 4, 240, 16);
      BoM.drawText(ctx, state.banner, 48, 8, BoM.COL.gold, 1);
    }
    if (!BoM.Save.data.sound) BoM.drawText(ctx, "MUTE", 280, 8, BoM.COL.gold, 1);
  }

  function drawAnim(ctx, state) {
    var a = state.anim;
    var att = unitById(state, a.att);
    var def = unitById(state, a.def);
    if (!att || !def) return;
    ctx.fillStyle = "rgba(8,6,12,0.72)";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    ctx.fillStyle = "#1c2436";
    ctx.fillRect(70, 48, 340, 160);
    ctx.strokeStyle = "#e2b656";
    ctx.strokeRect(70.5, 48.5, 339, 159);
    BoM.drawTextCenter(ctx, "THE CLASH", BoM.W / 2, 58, BoM.COL.gold, 2);
    var lunge = 0;
    if (a.frame > 8 && a.frame < 24) lunge = Math.sin((a.frame - 8) / 16 * Math.PI) * 18;
    var sa = roleStyle(att.role);
    var sd = roleStyle(def.role);
    sa.scale = 3;
    sd.scale = 3;
    sa.role = att.role;
    sd.role = def.role;
    sa.swing = a.frame > 8 && a.frame < 28;
    sd.frame = a.frame;
    sa.frame = a.frame;
    BoM.drawActor(ctx, 100 + lunge, 100, sa);
    BoM.drawActor(ctx, 300 - lunge, 100, sd);
    BoM.drawText(ctx, att.name, 96, 78, BoM.COL.cream, 1);
    BoM.drawText(ctx, def.name, 300, 78, BoM.COL.cream, 1);
    if (a.applied && a.blow) {
      var label = a.blow.miss ? "MISS" : (a.blow.crit ? "CRIT " + a.blow.dealt : "-" + a.blow.dealt);
      BoM.drawTextCenter(ctx, label, BoM.W / 2, 150, a.blow.crit ? "#e2b656" : BoM.COL.cream, 2);
      if (a.answer && !a.answer.miss) BoM.drawText(ctx, "counter " + a.answer.dealt, 96, 188, BoM.COL.red, 1);
      if (def.miracle && def.hp === 1) BoM.drawText(ctx, "preserved", 300, 188, BoM.COL.gold, 1);
    } else {
      BoM.drawTextCenter(ctx, "...", BoM.W / 2, 168, BoM.COL.dim, 1);
    }
  }

  function showRange(state, id) {
    var u = unitById(state, id);
    if (!u) return;
    state.sel = id;
    state.mode = "move";
    state.cursor = { x: u.x, y: u.y };
    u.ox = u.x;
    u.oy = u.y;
    state.range = reachable(state, u);
  }

  function grantGrowth(state) {
    if (!state || !BoM.Save) return;
    if (!BoM.Save.data.roster) BoM.Save.data.roster = {};
    var named = { moroni: 1, helaman: 1, lehi: 1, teancum: 1, pahoran: 1, moronihah: 1, mormon: 1, gid: 1 };
    var i, u, rec;
    for (i = 0; i < state.units.length; i++) {
      u = state.units[i];
      if (!u || u.dead || u.side !== "player" || !named[u.id]) continue;
      rec = BoM.Save.data.roster[u.id] || { level: 1, hp: 0, atk: 0, def: 0 };
      if (rec.level >= 6) continue;
      rec.level += 1;
      rec.hp += 1;
      if (rec.level % 2 === 0) rec.atk += 1;
      else rec.def += 1;
      BoM.Save.data.roster[u.id] = rec;
    }
    BoM.Save.store();
  }

  BoM.Tactics = {
    create: create,
    update: update,
    draw: draw,
    simulate: simulate,
    grantGrowth: grantGrowth,
    showRange: showRange,
    pan: function (dx, dy) {
      var state = this.current;
      if (!state) return;
      var maxX = Math.max(0, state.cols * CELL - 312);
      var maxY = Math.max(0, state.rows * CELL - (BoM.H - OY));
      state.panX = BoM.clamp((state.panX || 0) - dx, 0, maxX);
      state.panY = BoM.clamp((state.panY || 0) - dy, 0, maxY);
    },
    current: null,
    start: function (id) {
      this.current = create(id);
      BoM.Audio.play("battle");
      return this.current;
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
