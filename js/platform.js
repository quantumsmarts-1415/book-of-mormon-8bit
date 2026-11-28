/* Side-scrolling journeys: flight, storm, stealth-like escapes, flocks, a dodge, a last hill. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});
  var T = 16;

  var HEROES = {
    nephi: { sprite: "nephi", robe: "#7a3030", hair: "#2a1a10", skin: "#e6b48a", trim: "#e2b656" },
    laman: { sprite: "laman" },
    lemuel: { sprite: "lemuel" },
    sam: { sprite: "sam" },
    people: { sprite: "soldier", robe: "#3d5a40", hair: "#3a2414", skin: "#e0b48a", trim: "#c4a574" },
    alma: { sprite: "helaman", robe: "#3d4e73", hair: "#c8c0b0", skin: "#e6b48a", beard: true, trim: "#e2b656" },
    ammon: { sprite: "ammon", robe: "#2c4c6e", hair: "#2a1a10", skin: "#e6b48a", trim: "#d8d2c4", sling: true },
    samuel: { sprite: "samuel", robe: "#f3ead7", hair: "#2a1a10", skin: "#c48858", trim: "#c44536" },
    moroni: { sprite: "mormon", robe: "#243e6a", hair: "#3a2414", skin: "#e0b090", trim: "#e2b656", plates: true, cape: "#6b2430" }
  };

  function tileAt(state, tx, ty) {
    if (ty < 0 || ty >= state.rows.length) return ".";
    if (tx < 0 || tx >= state.cols) return "#";
    return state.rows[ty].charAt(tx);
  }

  function solid(state, tx, ty) {
    return tileAt(state, tx, ty) === "#";
  }

  function overlapsSolid(state, x, y, w, h) {
    var x0 = Math.floor(x / T);
    var y0 = Math.floor(y / T);
    var x1 = Math.floor((x + w - 0.01) / T);
    var y1 = Math.floor((y + h - 0.01) / T);
    var ty, tx;
    for (ty = y0; ty <= y1; ty++) {
      for (tx = x0; tx <= x1; tx++) if (solid(state, tx, ty)) return true;
    }
    return false;
  }

  function snapGround(rows, tileX, h) {
    var y, row;
    for (y = 0; y < rows.length; y++) {
      row = rows[y];
      if (tileX >= 0 && tileX < row.length && row.charAt(tileX) === "#") {
        return { x: tileX * T + 3, y: y * T - h };
      }
    }
    return { x: tileX * T + 3, y: 40 };
  }

  function makeEnemy(def, rows) {
    var h = def.kind === "barrel" ? 12 : 14;
    var w = def.kind === "barrel" ? 12 : 12;
    var spot = snapGround(rows, def.x, h);
    return {
      x: spot.x,
      y: spot.y,
      w: w,
      h: h,
      dir: 1,
      speed: def.speed || 0.5,
      left: def.left,
      right: def.right,
      phase: def.phase || 1,
      active: (def.phase || 1) === 1,
      awake: def.kind !== "sleeper",
      stun: 0,
      kind: def.kind || "guard",
      baseSpeed: def.speed || 0.5,
      spear: !!def.spear,
      chase: !!def.chase,
      cool: 40
    };
  }

  function makePickup(rows, def) {
    var spot = snapGround(rows, def.x, 10);
    return { x: spot.x, y: spot.y, w: 12, h: 10, kind: def.kind, got: false };
  }

  var LANES = [58, 108, 158];

  function createDodge(level) {
    return {
      id: level.id,
      level: level,
      mode: "dodge",
      theme: level.theme,
      music: level.music,
      hero: level.hero,
      name: level.name,
      objective: level.objective,
      rows: ["................"],
      cols: 1,
      phase: "play",
      won: false,
      lost: false,
      time: 0,
      banner: "",
      bannerT: 0,
      clearWait: 0,
      duration: level.duration || 1800,
      safeLane: 1,
      step: 0,
      wavePhase: "warn",
      waveT: 70,
      lanes: LANES.slice(),
      shots: [],
      note: "",
      player: {
        x: 220,
        y: LANES[1],
        w: 12,
        h: 14,
        vx: 0,
        vy: 0,
        hearts: level.hearts || 4,
        inv: 40,
        facing: 1,
        onGround: true
      }
    };
  }

  function create(id) {
    var level = BoM.LEVELS[id];
    if (!level) throw new Error("missing level " + id);
    if (level.mode === "dodge") return createDodge(level);
    var start = snapGround(level.rows, level.start, 16);
    var enemies = (level.enemies || []).map(function (e) { return makeEnemy(e, level.rows); });
    var pickups = (level.pickups || []).map(function (p) { return makePickup(level.rows, p); });
    return {
      id: id,
      level: level,
      mode: "run",
      theme: level.theme,
      music: level.music,
      hero: level.lead || level.hero,
      name: level.name,
      objective: level.objective,
      rows: level.rows,
      cols: level.cols,
      phase: "play",
      won: false,
      lost: false,
      time: 0,
      cam: 0,
      midDone: false,
      slept: false,
      banner: "",
      bannerT: 0,
      got: 0,
      need: level.need || 0,
      shots: [],
      spears: [],
      dust: [],
      brothers: false,
      slingCd: 0,
      note: "",
      clearWait: 0,
      pickups: pickups,
      enemies: enemies,
      player: {
        x: start.x,
        y: start.y,
        w: 10,
        h: 16,
        vx: 0,
        vy: 0,
        hearts: level.hearts || 3,
        inv: 0,
        facing: 1,
        onGround: true,
        coyote: 0,
        jumpBuf: 0,
        drop: 0,
        checkpoint: { x: start.x, y: start.y }
      }
    };
  }

  function hurt(state, reason) {
    var p = state.player;
    if (p.inv > 0 || state.lost || state.won) return;
    p.hearts -= 1;
    p.inv = 80;
    state.note = reason || "hit";
    state.hitPause = 4;
    if (BoM.fx) BoM.fx.shake = 5;
    BoM.Audio.sfx("hurt");
    if (p.hearts <= 0) {
      state.lost = true;
      state.phase = "lost";
    }
  }

  function respawn(state) {
    var p = state.player;
    p.hearts -= 1;
    p.inv = 90;
    p.x = p.checkpoint.x;
    p.y = p.checkpoint.y;
    p.vx = 0;
    p.vy = 0;
    state.note = "pit";
    state.hitPause = 6;
    if (BoM.fx) BoM.fx.shake = 6;
    burst(state, p.x, p.y);
    BoM.Audio.sfx("hurt");
    if (p.hearts <= 0) {
      state.lost = true;
      state.phase = "lost";
    }
  }

  function burst(state, x, y) {
    var i;
    for (i = 0; i < 8; i++) state.dust.push({ x: x, y: y, vx: (i - 4) * 0.4, vy: -1 - (i % 3) * 0.3, life: 14 });
  }

  function moveEnemy(state, e) {
    if (!e.active || !e.awake || e.stun > 0) return;
    var chasing = false;
    if (e.chase && state.player) {
      var cdx = state.player.x - e.x;
      if (Math.abs(cdx) < 110 && Math.abs(state.player.y - e.y) < 30) {
        e.dir = cdx >= 0 ? 1 : -1;
        chasing = true;
      }
    }
    var dir = e.dir || 1;
    var spd = chasing ? 1.05 : Math.abs(e.baseSpeed || 0.5);
    var nx = e.x + dir * spd;
    var probe = dir > 0 ? nx + e.w + 1 : nx - 1;
    var tx = Math.floor(probe / T);
    var body = Math.floor((e.y + e.h * 0.5) / T);
    var under = Math.floor((e.y + e.h + 3) / T);
    var minX = e.left * T;
    var maxX = e.right * T + T - e.w;
    var edge = !chasing && (nx < minX || nx > maxX);
    if (solid(state, tx, body) || !solid(state, tx, under) || edge) {
      e.dir = -dir;
    } else {
      e.x = nx;
    }
  }

  function tryJump(p) {
    if (p.jumpBuf > 0 && (p.onGround || p.coyote > 0)) {
      p.vy = -6.05;
      p.onGround = false;
      p.coyote = 0;
      p.jumpBuf = 0;
      BoM.Audio.sfx("jump");
    }
  }

  function updateRun(state, input) {
    if (state.hitPause > 0) {
      state.hitPause--;
      return;
    }
    var p = state.player;
    var prevY = p.y;
    if (input.left) { p.vx -= 0.35; p.facing = -1; }
    else if (input.right) { p.vx += 0.35; p.facing = 1; }
    else p.vx *= 0.62;
    if (p.vx > 1.85) p.vx = 1.85;
    if (p.vx < -1.85) p.vx = -1.85;
    if (!input.left && !input.right && Math.abs(p.vx) < 0.08) p.vx = 0;
    if (input.jump) p.jumpBuf = 8;
    else if (p.jumpBuf > 0) p.jumpBuf -= 1;
    if (input.jumpHeld) {
      p.heldJump = true;
      p.jumpHold = (p.jumpHold || 0) + 1;
    }
    if (input.down && p.onGround) p.drop = 8;
    tryJump(p);
    if (p.vy < 0 && p.heldJump && !input.jumpHeld) {
      if ((p.jumpHold || 0) > 9 && p.vy < -2.5) p.vy = -2.5;
      p.heldJump = false;
      p.jumpHold = 0;
    }
    p.vy = Math.min(p.vy + 0.34, 6.2);

    p.x += p.vx;
    if (overlapsSolid(state, p.x, p.y, p.w, p.h)) {
      if (p.vx > 0) p.x = Math.floor((p.x + p.w - 0.01) / T) * T - p.w;
      else p.x = Math.floor(p.x / T) * T + T;
      p.vx = 0;
    }
    if (p.x < 0) { p.x = 0; p.vx = 0; }

    var wasDrop = p.drop > 0;
    p.y += p.vy;
    var grounded = false;
    if (overlapsSolid(state, p.x, p.y, p.w, p.h)) {
      if (p.vy > 0) {
        p.y = Math.floor((p.y + p.h - 0.01) / T) * T - p.h;
        grounded = true;
      } else {
        p.y = Math.floor(p.y / T) * T + T;
      }
      p.vy = 0;
    }
    if (p.drop > 0) p.drop -= 1;
    if (!wasDrop && p.vy >= 0) {
      var bottom = p.y + p.h;
      var prevB = prevY + p.h;
      var x0 = Math.floor(p.x / T);
      var x1 = Math.floor((p.x + p.w - 0.01) / T);
      var ty = Math.floor((bottom - 0.01) / T);
      var tx;
      for (tx = x0; tx <= x1; tx++) {
        if (tileAt(state, tx, ty) === "=") {
          var top = ty * T;
          if (prevB <= top + 1 && bottom >= top) {
            p.y = top - p.h;
            p.vy = 0;
            grounded = true;
          }
        }
      }
    }
    if (grounded) p.onGround = true;
    else p.onGround = false;
    if (p.onGround) p.coyote = 7;
    else if (p.coyote > 0) p.coyote -= 1;

    if (p.y > state.rows.length * T + 8) respawn(state);

    var pcx = Math.floor((p.x + p.w / 2) / T);
    var i, e, shot, it;
    if (!state.midDone && state.level.mid != null && pcx >= state.level.mid) {
      state.midDone = true;
      state.banner = state.level.midText || "";
      state.bannerT = 220;
      state.hero = state.level.hero || state.hero;
      state.brothers = !!state.level.party;
      state.objective = state.level.objective2 || state.objective;
      for (i = 0; i < state.enemies.length; i++) {
        if (state.enemies[i].phase === 2) state.enemies[i].active = true;
      }
    }
    if (!state.slept && state.level.sleepX != null && pcx >= state.level.sleepX) {
      state.slept = true;
      state.banner = state.level.sleepText || "A deep sleep falls upon the camp.";
      state.bannerT = 220;
      for (i = 0; i < state.enemies.length; i++) state.enemies[i].awake = false;
    }
    if (state.bannerT > 0) state.bannerT -= 1;

    for (i = 0; i < state.enemies.length; i++) {
      e = state.enemies[i];
      if (e.stun > 0) e.stun -= 1;
      moveEnemy(state, e);
      if (e.spear && e.active && e.awake && e.stun <= 0) {
        e.cool -= 1;
        var sdx = p.x - e.x;
        if (e.cool <= 0 && Math.abs(sdx) < 100 && Math.abs(sdx) > 18 && Math.abs(p.y - e.y) < 22) {
          e.cool = 120;
          e.dir = sdx > 0 ? 1 : -1;
          state.spears.push({ x: e.x, y: e.y + 6, w: 12, h: 3, vx: e.dir * 2.2, life: 80 });
          BoM.Audio.sfx("spear");
        }
      }
      if (e.active && e.awake && e.stun <= 0 && BoM.rectHit(p, e)) {
        var feet = p.y + p.h;
        var grazed = feet <= e.y + e.h * 0.6;
        if (!grazed) hurt(state, e.kind);
      }
    }

    for (i = 0; i < state.pickups.length; i++) {
      it = state.pickups[i];
      if (!it.got && BoM.rectHit(p, it)) {
        it.got = true;
        state.got += 1;
        BoM.Audio.sfx("coin");
      }
    }

    for (i = state.spears.length - 1; i >= 0; i--) {
      shot = state.spears[i];
      shot.x += shot.vx;
      shot.life -= 1;
      if (BoM.rectHit(p, shot)) hurt(state, "spear");
      if (shot.life <= 0) state.spears.splice(i, 1);
    }
    if (p.onGround && Math.abs(p.vx) > 0.5 && state.time % 7 === 0) {
      state.dust.push({ x: p.x, y: p.y + p.h - 2, vx: -p.facing * 0.3, vy: 0, life: 8 });
      if (state.time % 21 === 0) BoM.Audio.sfx("step");
    }
    for (i = state.dust.length - 1; i >= 0; i--) {
      state.dust[i].x += state.dust[i].vx;
      state.dust[i].y += state.dust[i].vy;
      state.dust[i].life -= 1;
      if (state.dust[i].life <= 0) state.dust.splice(i, 1);
    }

    if (state.level.sling) {
      if (state.slingCd > 0) state.slingCd -= 1;
      if (input.action && state.slingCd <= 0 && !state.lost) {
        state.slingCd = 28;
        state.shots.push({
          x: p.x + (p.facing > 0 ? p.w : -6),
          y: p.y + 6,
          w: 4,
          h: 4,
          vx: p.facing * 3.2,
          life: 36
        });
        BoM.Audio.sfx("stun");
      }
      for (i = state.shots.length - 1; i >= 0; i--) {
        shot = state.shots[i];
        shot.x += shot.vx;
        shot.life -= 1;
        for (var j = 0; j < state.enemies.length; j++) {
          e = state.enemies[j];
          if (e.active && e.awake && e.stun <= 0 && BoM.rectHit(shot, e)) {
            e.stun = 150;
            shot.life = 0;
          }
        }
        if (shot.life <= 0) state.shots.splice(i, 1);
      }
    }

    /* checkpoints and goal share the body row */
    var x0b = Math.floor(p.x / T);
    var x1b = Math.floor((p.x + p.w - 0.01) / T);
    var y0b = Math.floor(p.y / T);
    var y1b = Math.floor((p.y + p.h - 0.01) / T);
    var ty, tx, ch;
    for (ty = y0b; ty <= y1b; ty++) {
      for (tx = x0b; tx <= x1b; tx++) {
        ch = tileAt(state, tx, ty);
        if (ch === "C") {
          var spot = snapGround(state.rows, tx, p.h);
          p.checkpoint = { x: spot.x, y: spot.y };
        }
        if (ch === "G" && !state.won && !state.lost) {
          if (state.need > 0 && state.got < state.need) {
            state.banner = "The flocks are still scattered.";
            state.bannerT = 90;
          } else {
            state.won = true;
            state.phase = "cleared";
            state.clearWait = 0;
            BoM.Audio.sfx("win");
          }
        }
      }
    }

    var maxCam = Math.max(0, state.cols * T - BoM.W);
    state.cam = BoM.clamp(p.x - 180, 0, maxCam);
    if (p.inv > 0) p.inv -= 1;
  }

  function spawnWave(state) {
    var lane;
    for (lane = 0; lane < 3; lane++) {
      if (lane === state.safeLane) continue;
      state.shots.push({ x: -12, y: state.lanes[lane] + 3, w: 14, h: 6, vx: 2.7, vy: 0, kind: "arrow" });
      state.shots.push({ x: BoM.W + 4, y: state.lanes[lane] + 4, w: 8, h: 8, vx: -2.5, vy: 0, kind: "stone" });
    }
  }

  function updateDodge(state, input) {
    var p = state.player;
    var speed = 3.4;
    if (input.up) p.y -= speed;
    if (input.down) p.y += speed;
    if (input.left) { p.x -= 1.7; p.facing = -1; }
    if (input.right) { p.x += 1.7; p.facing = 1; }
    if (p.y < state.lanes[0]) p.y = state.lanes[0];
    if (p.y > state.lanes[2]) p.y = state.lanes[2];
    if (p.x < 36) p.x = 36;
    if (p.x > BoM.W - 48) p.x = BoM.W - 48;

    state.waveT -= 1;
    if (state.wavePhase === "warn") {
      if (state.waveT <= 0) {
        spawnWave(state);
        state.wavePhase = "flight";
        state.waveT = 220;
      }
    } else if (state.waveT <= 0 || state.shots.length === 0) {
      state.shots = [];
      state.step += 1;
      var seq = [1, 0, 1, 2];
      state.safeLane = seq[state.step % 4];
      state.wavePhase = "warn";
      state.waveT = 62;
    }

    var i, s;
    for (i = state.shots.length - 1; i >= 0; i--) {
      s = state.shots[i];
      s.x += s.vx;
      if (BoM.rectHit(p, s)) hurt(state, "shot");
      if (s.x < -30 || s.x > BoM.W + 30) state.shots.splice(i, 1);
    }
    if (p.inv > 0) p.inv -= 1;
    if (!state.lost && state.time >= state.duration && state.wavePhase === "warn") {
      state.won = true;
      state.phase = "cleared";
      state.clearWait = 0;
      BoM.Audio.sfx("win");
    }
  }

  function update(state, input) {
    if (!state || state.lost || state.phase === "cleared") return;
    state.time += 1;
    if (state.mode === "dodge") updateDodge(state, input || {});
    else updateRun(state, input || {});
  }

  function bot(state) {
    if (state.mode === "dodge") {
      var target = state.lanes[state.safeLane];
      var py = state.player.y;
      return {
        left: false, right: false, jump: false, action: false, down: py < target - 1, up: py > target + 1,
        confirm: false, cancel: false, endPhase: false, pause: false, mute: false
      };
    }
    var p = state.player;
    var input = {
      left: false, right: true, up: false, down: false, jump: false, action: false,
      confirm: false, cancel: false, endPhase: false, pause: false, mute: false
    };
    var front = p.x + p.w + 6;
    var tx = Math.floor(front / T);
    var tx2 = tx + 1;
    var groundRow = Math.floor((p.y + p.h + 2) / T);
    var wall = solid(state, tx, groundRow - 1) || solid(state, tx, groundRow - 2);
    var gap = !solid(state, tx, groundRow) || !solid(state, tx2, groundRow);
    var threat = false;
    var i, e, it;
    for (i = 0; i < state.enemies.length; i++) {
      e = state.enemies[i];
      if (!e.active || !e.awake || e.stun > 0) continue;
      var dx = e.x - (p.x + p.w);
      if (dx > -6 && dx < 42 && Math.abs((e.y + e.h) - (p.y + p.h)) < 18) threat = true;
    }
    var sp;
    for (i = 0; i < (state.spears || []).length; i++) {
      sp = state.spears[i];
      if (sp.x > p.x && sp.x - p.x < 46 && Math.abs(sp.y - (p.y + 6)) < 12) threat = true;
    }
    if (p.onGround && (wall || gap || threat)) input.jump = true;
    for (i = 0; i < state.pickups.length; i++) {
      it = state.pickups[i];
      if (it.got) continue;
      if (it.x > p.x - 4 && it.x < p.x + 28 && it.y + it.h > p.y && it.y < p.y + p.h) {
        /* walking into it is enough */
      }
    }
    if (state.level && state.level.sling && threat) input.action = true;
    return input;
  }

  function simulate(id) {
    var state = create(id);
    var best = state.player.x;
    var still = 0;
    var f;
    var max = state.mode === "dodge" ? 8000 : 20000;
    for (f = 0; f < max && !state.won && !state.lost; f++) {
      update(state, bot(state));
      if (state.mode !== "dodge") {
        if (state.player.x > best + 0.4) { best = state.player.x; still = 0; }
        else if (++still > 360) {
          state.lost = true;
          state.note = "stuck at " + Math.round(state.player.x);
        }
      }
    }
    return {
      id: id,
      won: !!state.won,
      lost: !!state.lost,
      note: state.note,
      x: Math.round(state.player.x),
      hearts: state.player.hearts,
      time: state.time,
      got: state.got || 0
    };
  }

  function drawBackdrop(ctx, state) {
    var theme = state.theme;
    var cam = state.cam || 0;
    if (BoM.Sprites) {
      BoM.Sprites.sky(ctx, theme, cam, state.time || 0);
      return;
    }
    var sky = "#243656";
    var hill = "#1a2830";
    if (theme === "jerusalem") { sky = "#141a2e"; hill = "#2a241c"; }
    else if (theme === "ship") { sky = "#1a2744"; hill = "#0e1c30"; }
    else if (theme === "night" || theme === "ruins" || theme === "wall") { sky = "#121826"; hill = "#1c2430"; }
    else if (theme === "canyon") { sky = "#c4a07a"; hill = "#6b4228"; }
    else if (theme === "oasis") { sky = "#87b7d4"; hill = "#2f6a3a"; }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    ctx.fillStyle = hill;
    var i, x, base;
    for (i = 0; i < 8; i++) {
      x = ((i * 80 - cam * 0.3) % (BoM.W + 80)) - 40;
      base = theme === "canyon" ? 150 : 168;
      ctx.fillRect(x, base - (i % 3) * 10, 70, 90);
    }
    if (theme === "jerusalem" || theme === "night" || theme === "wall" || theme === "ruins") {
      ctx.fillStyle = "#f3ead7";
      ctx.fillRect(400, 28, 6, 6);
      ctx.fillStyle = "#e2b656";
      ctx.fillRect(392, 36, 3, 3);
    }
    if (theme === "ship") {
      var drop;
      ctx.fillStyle = "rgba(200,220,240,0.35)";
      for (drop = 0; drop < 40; drop++) {
        var rx = (drop * 53 + state.time * 3) % BoM.W;
        var ry = (drop * 37 + state.time * 4) % 200;
        ctx.fillRect(rx, ry, 1, 3);
      }
    }
  }

  function drawTiles(ctx, state) {
    if (state.mode === "dodge") return;
    var cam = state.cam || 0;
    var x0 = Math.floor(cam / T) - 1;
    var x1 = x0 + Math.ceil(BoM.W / T) + 2;
    var y, x, ch, px, py, col;
    for (y = 0; y < state.rows.length; y++) {
      for (x = x0; x <= x1; x++) {
        ch = tileAt(state, x, y);
        px = Math.round(x * T - cam);
        py = 22 + y * T;
        if (ch === "#" ) {
          var tileName = "stone";
          if (state.theme === "ship") tileName = "wood";
          else if (state.theme === "canyon") tileName = "sand";
          else if (state.theme === "oasis") tileName = "grass";
          else if (state.theme === "night" || state.theme === "ruins") tileName = "night";
          else if (state.theme === "wall") tileName = "fort";
          if (BoM.Sprites) BoM.Sprites.tile(ctx, tileName, px, py);
          else {
            col = "#6e6458";
            ctx.fillStyle = col;
            ctx.fillRect(px, py, T, T);
          }
        } else if (ch === "=") {
          ctx.fillStyle = "#c4a574";
          ctx.fillRect(px, py, T, 5);
          ctx.fillStyle = "#6b4226";
          ctx.fillRect(px, py + 5, T, 2);
        } else if ((state.theme === "ship" || state.theme === "oasis") && y >= 12 && ch === ".") {
          if (BoM.Sprites) BoM.Sprites.tile(ctx, "water", px, py);
          else {
            ctx.fillStyle = state.theme === "ship" ? "#1e4c78" : "#2a6a8a";
            ctx.fillRect(px, py, T, T);
          }
        } else if (state.theme === "canyon" && y >= 12 && ch === ".") {
          ctx.fillStyle = "#24160e";
          ctx.fillRect(px, py, T, T);
        }
        if (ch === "G") {
          ctx.fillStyle = "#6e6458";
          ctx.fillRect(px - 6, py - 52, 10, 68);
          ctx.fillRect(px + 16, py - 52, 10, 68);
          ctx.fillRect(px - 8, py - 60, 36, 12);
          ctx.fillStyle = "#e2b656";
          ctx.fillRect(px + 4, py - 48, 3, 28);
          ctx.fillStyle = "#8c3034";
          ctx.fillRect(px + 7, py - 48, 14, 10);
        }
        if (ch === "C") {
          ctx.fillStyle = "#7dba6a";
          ctx.fillRect(px + 6, py + 12, 4, 4);
        }
      }
    }
  }

  function drawEnemy(ctx, e, cam) {
    var x = Math.round(e.x - cam);
    var y = Math.round(22 + e.y);
    if (e.kind === "barrel") {
      ctx.fillStyle = e.stun > 0 ? "#5a4632" : "#8a5a30";
      ctx.fillRect(x, y, e.w, e.h);
      ctx.fillStyle = "#3a2414";
      ctx.fillRect(x, y + 4, e.w, 2);
      ctx.fillRect(x, y + 8, e.w, 2);
      return;
    }
    var opt = { scale: 1, sprite: "lamanite", role: "guard", robe: "#6b3a2a", hair: "#1a120c", skin: "#c48858", helm: "#5a4632" };
    if (e.kind === "raider") opt = { scale: 1, sprite: "lamanite", role: "raider", robe: "#6b2a2a", hair: "#1a120c", skin: "#c48858", trim: "#e2b656" };
    if (e.kind === "watcher") opt = { scale: 1, sprite: "robber", role: "watcher", robe: "#3a2a28", hair: "#1a120c", skin: "#c48858", helm: "#8a8078" };
    if (!e.awake || e.kind === "sleeper") { opt.robe = "#3a342c"; opt.sprite = "robber"; }
    opt.walk = e.awake && e.stun <= 0;
    opt.frame = stateTime(e);
    opt.scale = 2;
    opt.flip = e.dir < 0;
    opt.swing = e.cool > 90;
    if (e.stun > 0 && Math.floor(e.stun / 4) % 2 === 0) return;
    BoM.drawActor(ctx, x - 10, y + e.h - 32, opt);
    if (!e.awake || e.kind === "sleeper") {
      BoM.drawText(ctx, "z", x + 12, y - 6, "#f3ead7", 1);
    }
  }

  function stateTime(e) { return Math.floor((e.x || 0) / 2); }

  function drawDodge(ctx, state) {
    ctx.fillStyle = "#12182a";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    ctx.fillStyle = "#f4f0e4";
    var x, y;
    for (x = 0; x < 16; x++) ctx.fillRect((x * 41 + 12) % BoM.W, 8 + (x * 9) % 28, x % 4 === 0 ? 2 : 1, 1);
    ctx.fillStyle = "#243044";
    ctx.beginPath();
    ctx.moveTo(0, 70);
    ctx.lineTo(80, 48);
    ctx.lineTo(180, 66);
    ctx.lineTo(300, 42);
    ctx.lineTo(BoM.W, 64);
    ctx.lineTo(BoM.W, 80);
    ctx.lineTo(0, 80);
    ctx.fill();
    ctx.fillStyle = "#6e6458";
    ctx.fillRect(0, 72, BoM.W, BoM.H - 72);
    for (y = 72; y < BoM.H; y += 12) {
      ctx.fillStyle = ((y / 12) % 2 === 0) ? "#5a5248" : "#7a7268";
      ctx.fillRect(0, y, BoM.W, 2);
      ctx.fillStyle = "#4a4038";
      for (x = (y % 24 === 0 ? 0 : 10); x < BoM.W; x += 22) ctx.fillRect(x, y + 2, 2, 10);
    }
    for (x = 0; x < BoM.W; x += 18) {
      ctx.fillStyle = "#5a5248";
      ctx.fillRect(x, 56, 11, 18);
      ctx.fillStyle = "#4a4038";
      ctx.fillRect(x, 56, 11, 3);
    }
    ctx.fillStyle = "#1a1420";
    for (x = 8; x < BoM.W; x += 20) {
      ctx.fillRect(x, 248, 8, 16);
      ctx.fillRect(x + 2, 242, 4, 6);
    }
    var lane, y, safe;
    for (lane = 0; lane < 3; lane++) {
      y = 22 + state.lanes[lane];
      safe = lane === state.safeLane;
      ctx.fillStyle = safe ? "#c4a574" : "#4a4038";
      ctx.fillRect(20, y + 14, BoM.W - 40, 4);
      if (!safe && state.wavePhase === "warn") {
        var flash = Math.floor(state.time / 6) % 2 === 0;
        ctx.fillStyle = flash ? "#c44536" : "#6b2430";
        ctx.fillRect(20, y, 8, 14);
        ctx.fillRect(BoM.W - 28, y, 8, 14);
      }
    }
    var i, s;
    for (i = 0; i < state.shots.length; i++) {
      s = state.shots[i];
      if (s.kind === "stone") {
        ctx.fillStyle = "#8a8078";
        ctx.fillRect(s.x, 22 + s.y, s.w, s.h);
      } else {
        ctx.fillStyle = "#d8d2c4";
        ctx.fillRect(s.x, 22 + s.y, s.w, s.h);
        ctx.fillStyle = "#6b4226";
        ctx.fillRect(s.x + s.w - 3, 22 + s.y, 3, s.h);
      }
    }
    var p = state.player;
    if (!(p.inv > 0 && Math.floor(state.time / 4) % 2 === 0)) {
      var opt = {};
      var hero = HEROES[state.hero] || HEROES.samuel;
      var hk;
      for (hk in hero) opt[hk] = hero[hk];
      opt.scale = 2;
      opt.frame = state.time;
      opt.walk = Math.abs(p.vx || 0) > 0.2;
      BoM.drawActor(ctx, p.x - 8, 22 + p.y + p.h - 32, opt);
    }
    var prog = Math.min(1, state.time / state.duration);
    ctx.fillStyle = "#1a1420";
    ctx.fillRect(330, 8, 140, 6);
    ctx.fillStyle = "#e2b656";
    ctx.fillRect(330, 8, Math.floor(140 * prog), 6);
  }

  function drawDressing(ctx, state) {
    var cam = state.cam || 0;
    var ground = 22 + 12 * T;
    var tx0 = Math.floor(cam / T) - 2;
    var tx, sx, h, n, flicker;
    var theme = state.theme;
    for (tx = tx0; tx < tx0 + 40; tx++) {
      if (tx < 0) continue;
      sx = Math.round(tx * T - cam);
      n = tx % 18;
      if (theme === "jerusalem" || theme === "wall") {
        if (n === 0 || n === 9) {
          h = 96 + (tx % 5) * 14;
          ctx.fillStyle = n === 0 ? "#5a5248" : "#4a4038";
          ctx.fillRect(sx, ground - h, 58, h);
          ctx.fillStyle = "#2a241c";
          ctx.fillRect(sx - 4, ground - h - 8, 66, 10);
          ctx.fillStyle = "#6e6458";
          for (var course = 16; course < h - 8; course += 14) ctx.fillRect(sx, ground - h + course, 58, 2);
          ctx.fillStyle = ((state.time + tx) % 11 < 6) ? "#e2b656" : "#1a1420";
          ctx.fillRect(sx + 8, ground - h + 18, 8, 10);
          ctx.fillRect(sx + 28, ground - h + 18, 8, 10);
          ctx.fillRect(sx + 8, ground - h + 40, 8, 10);
          ctx.fillStyle = "#3a342c";
          ctx.fillRect(sx + 22, ground - 28, 12, 28);
        } else if (n === 4) {
          ctx.fillStyle = "#8c3034";
          ctx.fillRect(sx - 8, ground - 46, 52, 8);
          ctx.fillStyle = "#6b4228";
          ctx.fillRect(sx, ground - 38, 4, 38);
          ctx.fillRect(sx + 32, ground - 38, 4, 38);
          ctx.fillStyle = "#e2b656";
          ctx.fillRect(sx + 8, ground - 18, 8, 8);
          ctx.fillStyle = "#7dba6a";
          ctx.fillRect(sx + 18, ground - 16, 10, 6);
        } else if (n === 2 || n === 7) {
          flicker = (state.time + tx * 5) % 7 < 5;
          ctx.fillStyle = "#5a3a28";
          ctx.fillRect(sx + 6, ground - 34, 4, 34);
          ctx.fillStyle = flicker ? "#e2b656" : "#c44536";
          ctx.fillRect(sx + 2, ground - 42 - (flicker ? 2 : 0), 12, 10);
          ctx.fillStyle = flicker ? "#f3ead7" : "#e2582a";
          ctx.fillRect(sx + 5, ground - 40, 6, 4);
        }
        if (tx % 16 === 8) {
          ctx.fillStyle = "#6e6458";
          ctx.fillRect(sx, ground - 86, 8, 86);
          ctx.fillRect(sx + 44, ground - 86, 8, 86);
          ctx.fillRect(sx - 2, ground - 96, 56, 12);
          ctx.fillRect(sx + 8, ground - 86, 36, 6);
        }
      } else if (theme === "ship") {
        if (n === 1 || n === 11) {
          ctx.fillStyle = "#d8d2c4";
          ctx.fillRect(sx + 8, ground - 118, 4, 118);
          ctx.fillStyle = "#f4f0e4";
          ctx.beginPath();
          ctx.moveTo(sx + 12, ground - 110);
          ctx.lineTo(sx + 46, ground - 78);
          ctx.lineTo(sx + 12, ground - 46);
          ctx.fill();
          ctx.fillStyle = "#6b4228";
          ctx.fillRect(sx + 12, ground - 96, 28, 1);
          ctx.fillRect(sx + 12, ground - 64, 22, 1);
        } else if (n % 4 === 0) {
          ctx.fillStyle = "#8a5a32";
          ctx.fillRect(sx + 4, ground - 18, 4, 18);
        }
        if (n === 6) {
          flicker = (state.time + tx) % 6 < 4;
          ctx.fillStyle = "#5a3a28";
          ctx.fillRect(sx + 6, ground - 22, 3, 22);
          ctx.fillStyle = flicker ? "#e2b656" : "#c44536";
          ctx.fillRect(sx + 2, ground - 28, 11, 8);
        }
      } else if (theme === "canyon") {
        if (n === 1 || n === 10) {
          h = 64 + (tx % 3) * 20;
          ctx.fillStyle = "#a87848";
          ctx.beginPath();
          ctx.moveTo(sx, ground);
          ctx.lineTo(sx + 18, ground - h);
          ctx.lineTo(sx + 48, ground - h);
          ctx.lineTo(sx + 70, ground);
          ctx.fill();
          ctx.fillStyle = "#c49868";
          ctx.fillRect(sx + 18, ground - h, 30, 6);
        }
      } else if (theme === "night" || theme === "ruins") {
        if (n === 3 || n === 12) {
          ctx.fillStyle = "#3a342c";
          ctx.fillRect(sx, ground - 42, 40, 42);
          ctx.fillStyle = "#2a241c";
          ctx.beginPath();
          ctx.moveTo(sx - 6, ground - 40);
          ctx.lineTo(sx + 20, ground - 68);
          ctx.lineTo(sx + 46, ground - 40);
          ctx.fill();
          flicker = (state.time + tx) % 5 < 3;
          ctx.fillStyle = flicker ? "#e2582a" : "#e2b656";
          ctx.fillRect(sx + 16, ground - 16, 8, 5);
        } else if (theme === "ruins" && (n === 0 || n === 8)) {
          ctx.fillStyle = "#5a5248";
          ctx.fillRect(sx + 4, ground - 72, 10, 72);
          ctx.fillRect(sx + 20, ground - 40, 10, 40);
          ctx.fillStyle = "#6e6458";
          ctx.fillRect(sx, ground - 78, 18, 8);
        }
      } else if (theme === "oasis" && (n === 2 || n === 11)) {
        ctx.fillStyle = "#6b4228";
        ctx.fillRect(sx + 10, ground - 52, 5, 52);
        ctx.fillStyle = "#2f6a3a";
        ctx.beginPath();
        ctx.arc(sx + 12, ground - 56, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#3a8a48";
        ctx.beginPath();
        ctx.arc(sx + 4, ground - 48, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function draw(ctx, state) {
    if (!state) return;
    if (state.mode === "dodge") {
      drawDodge(ctx, state);
    } else {
      drawBackdrop(ctx, state);
      drawDressing(ctx, state);
      drawTiles(ctx, state);
      var cam = state.cam || 0;
      var i;
      for (i = 0; i < state.pickups.length; i++) {
        if (!state.pickups[i].got) BoM.drawSheep(ctx, Math.round(state.pickups[i].x - cam), 22 + state.pickups[i].y);
      }
      for (i = 0; i < state.enemies.length; i++) {
        if (state.enemies[i].active) drawEnemy(ctx, state.enemies[i], cam);
      }
      for (i = 0; i < state.dust.length; i++) {
        ctx.fillStyle = "rgba(232,214,180," + (state.dust[i].life / 12) + ")";
        ctx.fillRect(Math.round(state.dust[i].x - cam), 22 + state.dust[i].y, 2, 2);
      }
      for (i = 0; i < state.spears.length; i++) {
        var sp = state.spears[i];
        ctx.fillStyle = "#c4a574";
        ctx.fillRect(Math.round(sp.x - cam), 22 + sp.y, sp.w, sp.h);
        ctx.fillStyle = "#d0d6e0";
        ctx.fillRect(Math.round(sp.x - cam + (sp.vx > 0 ? sp.w - 3 : 0)), 22 + sp.y, 3, 3);
      }
      for (i = 0; i < state.shots.length; i++) {
        var s = state.shots[i];
        ctx.fillStyle = "#f3ead7";
        ctx.fillRect(Math.round(s.x - cam), 22 + s.y, s.w, s.h);
      }
      var p = state.player;
      if (state.brothers) {
        var party = ["laman", "lemuel", "sam"];
        for (i = 0; i < party.length; i++) {
          BoM.drawActor(ctx, Math.round(p.x - cam) - 22 * (i + 1), 22 + Math.round(p.y) + p.h - 32, {
            sprite: party[i], scale: 2, walk: Math.abs(p.vx) > 0.2, frame: state.time + i * 3, flip: p.facing < 0
          });
        }
      }
      if (!(p.inv > 0 && Math.floor(state.time / 4) % 2 === 0)) {
        var opt = {};
        var base = HEROES[state.hero] || HEROES.nephi;
        for (var k in base) opt[k] = base[k];
        opt.scale = 2;
        opt.walk = Math.abs(p.vx) > 0.2 && p.onGround;
        opt.swing = !p.onGround;
        opt.frame = state.time;
        opt.flip = p.facing < 0;
        BoM.drawActor(ctx, Math.round(p.x - cam) - 8, 22 + Math.round(p.y) + p.h - 32, opt);
      }
    }
    drawHud(ctx, state);
    if (state.phase === "cleared") {
      ctx.fillStyle = "rgba(12,10,16,0.55)";
      ctx.fillRect(0, 0, BoM.W, BoM.H);
      BoM.drawTextCenter(ctx, "THE WAY IS OPEN", BoM.W / 2, 110, BoM.COL.gold, 2);
      BoM.drawTextCenter(ctx, "Z TO CONTINUE", BoM.W / 2, 140, BoM.COL.cream, 1);
    }
  }

  function drawHud(ctx, state) {
    ctx.fillStyle = "rgba(12,10,16,0.72)";
    ctx.fillRect(0, 0, BoM.W, 20);
    var p = state.player;
    var i;
    for (i = 0; i < (state.level.hearts || p.hearts); i++) BoM.drawHeart(ctx, 6 + i * 10, 6, i < p.hearts);
    var obj = state.objective || "";
    if (state.need) obj += "  " + (state.got || 0) + "/" + state.need;
    BoM.drawText(ctx, obj, 8 + ((state.level.hearts || 3) * 10) + 8, 6, BoM.COL.cream, 1);
    if (!BoM.Save.data.sound) BoM.drawText(ctx, "MUTE", BoM.W - 36, 6, BoM.COL.gold, 1);
    if (state.bannerT > 0 && state.banner) {
      var lines = BoM.wrap(state.banner, 46);
      var h = 10 + lines.length * 10;
      ctx.fillStyle = "rgba(20,16,28,0.88)";
      ctx.fillRect(16, 28, BoM.W - 32, h);
      ctx.strokeStyle = BoM.COL.gold;
      ctx.strokeRect(16.5, 28.5, BoM.W - 33, h - 1);
      for (i = 0; i < lines.length; i++) BoM.drawText(ctx, lines[i], 24, 34 + i * 10, BoM.COL.cream, 1);
    }
  }

  BoM.Platform = {
    create: create,
    update: update,
    draw: draw,
    bot: bot,
    simulate: simulate,
    current: null,
    start: function (id) {
      this.current = create(id);
      BoM.Audio.play(this.current.music || "field");
      return this.current;
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
