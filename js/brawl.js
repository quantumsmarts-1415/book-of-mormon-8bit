/* Arena at the waters of Sebus. Percent and knockback, not a graphic fight. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  var PLATS = [
    { x: 120, y: 196, w: 240, h: 12 },
    { x: 36, y: 150, w: 86, h: 10 },
    { x: 358, y: 150, w: 86, h: 10 },
    { x: 196, y: 118, w: 88, h: 10 }
  ];

  function makeFighter(x, y, kind) {
    return {
      x: x, y: y, w: 14, h: 18, vx: 0, vy: 0,
      facing: kind === "ammon" ? 1 : -1,
      percent: 0,
      weight: kind === "ammon" ? 1.2 : 0.8,
      onGround: false,
      attack: 0,
      hurt: 0,
      stun: 0,
      alive: true,
      kind: kind,
      ai: 0,
      hit: {}
    };
  }

  function create() {
    return {
      id: "sebus",
      name: "The Waters of Sebus",
      objective: "Drive the raiders into the water.",
      music: "brawl",
      phase: "play",
      won: false,
      lost: false,
      time: 0,
      clearWait: 0,
      stocks: 3,
      wave: 0,
      waves: [
        { n: 2 },
        { n: 3 },
        { n: 3 },
        { n: 2 },
        { n: 3 },
        { n: 1, chief: true }
      ],
      spawned: false,
      banner: "They come to scatter the flocks.",
      bannerT: 120,
      gap: 0,
      note: "",
      shots: [],
      sparks: [],
      sling: 0,
      player: makeFighter(200, 160, "ammon"),
      foes: []
    };
  }

  function onPlat(ent) {
    var i, p, feet, prev;
    if (ent.vy < 0) return false;
    feet = ent.y + ent.h;
    prev = feet - ent.vy;
    for (i = 0; i < PLATS.length; i++) {
      p = PLATS[i];
      if (ent.x + ent.w > p.x + 2 && ent.x < p.x + p.w - 2 && prev <= p.y + 2 && feet >= p.y && feet <= p.y + p.h + 8) {
        ent.y = p.y - ent.h;
        ent.vy = 0;
        ent.onGround = true;
        return true;
      }
    }
    return false;
  }

  function launch(ent, dir, power) {
    var w = ent.weight || 1;
    ent.vx = dir * (3.6 + power * 0.15) / w;
    ent.vy = -(3.4 + power * 0.05) / w;
    ent.percent += power;
    ent.hurt = 26;
    ent.onGround = false;
    if (BoM.fx) BoM.fx.shake = Math.min(7, 2 + Math.floor(power / 12));
    BoM.Audio.sfx("hit");
  }

  function splash(state, x, y) {
    var i;
    for (i = 0; i < 6; i++) state.sparks.push({ x: x, y: y, vx: (i - 3) * 0.6, vy: -1.5 - (i % 3) * 0.3, life: 16 });
  }

  function spawnWave(state) {
    var spec = state.waves[state.wave];
    var n = spec.n;
    var i;
    state.foes = [];
    for (i = 0; i < n; i++) {
      var kind = spec.chief && i === 0 ? "chief" : "raider";
      var spots = [150, 210, 270, 320, 180];
      var f = makeFighter(spots[i % spots.length], 168, kind);
      f.facing = i % 2 === 0 ? 1 : -1;
      if (kind === "chief") f.weight = 1.25;
      state.foes.push(f);
    }
    state.spawned = true;
    state.banner = spec.chief ? "Their leader comes to the water." : (state.wave === 0 ? "Ammon stands at the water." : "Another band comes down.");
    state.bannerT = 90;
  }

  function living(list) {
    var n = 0;
    var i;
    for (i = 0; i < list.length; i++) if (list[i].alive) n++;
    return n;
  }

  function nearest(state) {
    var best = null;
    var bd = 9999;
    var i, f, d;
    var p = state.player;
    for (i = 0; i < state.foes.length; i++) {
      f = state.foes[i];
      if (!f.alive) continue;
      d = Math.abs(f.x - p.x) + Math.abs(f.y - p.y);
      if (d < bd) { bd = d; best = f; }
    }
    return best;
  }

  function physics(ent, input, isPlayer) {
    if (!ent.alive) return;
    if (ent.hurt > 0) ent.hurt--;
    if (ent.hurt > 0) {
      ent.vx *= 0.99;
    } else if (isPlayer) {
      if (input.left) { ent.vx -= 0.55; ent.facing = -1; }
      else if (input.right) { ent.vx += 0.55; ent.facing = 1; }
      else ent.vx *= 0.72;
      if (ent.vx > 2.6) ent.vx = 2.6;
      if (ent.vx < -2.6) ent.vx = -2.6;
      if ((input.up || input.jump) && ent.onGround) {
        ent.vy = -7.1;
        ent.onGround = false;
        BoM.Audio.sfx("jump");
      }
    }
    ent.vy = Math.min(ent.vy + 0.42, 8);
    ent.x += ent.vx;
    ent.y += ent.vy;
    ent.onGround = false;
    onPlat(ent);
  }

  function swordBox(ent) {
    var x = ent.facing > 0 ? ent.x + ent.w - 2 : ent.x - 16;
    return { x: x, y: ent.y + 4, w: 18, h: 12 };
  }

  function update(state, input) {
    if (!state || state.won || state.lost || state.phase === "cleared") return;
    input = input || {};
    state.time++;
    if (state.bannerT > 0) state.bannerT--;
    if (!state.spawned) {
      if (state.gap > 0) state.gap--;
      else if (state.wave >= state.waves.length) {
        state.won = true;
        state.phase = "cleared";
        BoM.Audio.sfx("win");
        return;
      } else spawnWave(state);
    }
    var p = state.player;
    physics(p, input, true);
    if ((input.confirm || input.sword || input.attack) && p.attack <= 0) {
      p.attack = 14;
      p.hit = {};
      BoM.Audio.sfx("stun");
    }
    if (p.attack > 0) p.attack--;
    if (state.sling > 0) state.sling--;
    if ((input.action || input.sling) && state.sling <= 0) {
      state.sling = 28;
      state.shots.push({ x: p.x + (p.facing > 0 ? 12 : -4), y: p.y + 8, vx: p.facing * 4.4, life: 40, w: 4, h: 4 });
    }
    var i, f, box;
    for (i = state.shots.length - 1; i >= 0; i--) {
      var s = state.shots[i];
      s.x += s.vx;
      s.life--;
      var hit = false;
      for (var j = 0; j < state.foes.length; j++) {
        f = state.foes[j];
        if (!f.alive) continue;
        if (BoM.rectHit(s, f)) {
          launch(f, s.vx > 0 ? 1 : -1, 12);
          splash(state, f.x, f.y);
          hit = true;
        }
      }
      if (hit || s.life <= 0 || s.x < -10 || s.x > 500) state.shots.splice(i, 1);
    }
    if (p.attack > 4 && p.attack < 12) {
      box = swordBox(p);
      for (i = 0; i < state.foes.length; i++) {
        f = state.foes[i];
        if (!f.alive || p.hit[i]) continue;
        if (BoM.rectHit(box, f)) {
          p.hit[i] = true;
          launch(f, p.facing, 20 + Math.floor(p.percent / 10));
          splash(state, f.x + 6, f.y + 8);
        }
      }
    }
    for (i = 0; i < state.foes.length; i++) {
      f = state.foes[i];
      if (!f.alive) continue;
      f.ai++;
      var dir = p.x > f.x ? 1 : -1;
      var foeInput = {
        left: dir < 0,
        right: dir > 0,
        jump: p.y + 20 < f.y && f.onGround && Math.abs(p.x - f.x) < 90
      };
      if (Math.abs(p.x - f.x) < 22 && Math.abs(p.y - f.y) < 20 && f.ai % 48 === 0 && p.hurt <= 0) {
        launch(p, dir, f.kind === "chief" ? 16 : 11);
        splash(state, p.x, p.y);
      }
      physics(f, foeInput, true);
      if (f.y > 250 || f.x < -30 || f.x > 510) {
        f.alive = false;
        splash(state, BoM.clamp(f.x, 20, 450), 230);
        state.banner = f.kind === "chief" ? "Their leader falls into the water." : "One flees into the water.";
        state.bannerT = 70;
      }
    }
    if (p.y > 250 || p.x < -30 || p.x > 510) {
      state.stocks--;
      if (state.stocks <= 0) {
        state.lost = true;
        state.note = "fall";
        return;
      }
      p.x = 220;
      p.y = 150;
      p.vx = 0;
      p.vy = 0;
      p.percent = Math.max(0, p.percent - 30);
      p.hurt = 40;
      state.banner = "Ammon finds his feet.";
      state.bannerT = 50;
    }
    for (i = state.sparks.length - 1; i >= 0; i--) {
      var sp = state.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life--;
      if (sp.life <= 0) state.sparks.splice(i, 1);
    }
    if (living(state.foes) === 0 && state.spawned) {
      state.wave++;
      state.spawned = false;
      state.gap = 40;
      if (state.wave >= state.waves.length) {
        state.won = true;
        state.phase = "cleared";
        state.clearWait = 0;
        BoM.Audio.sfx("win");
      }
    }
  }

  function bot(state) {
    var p = state.player;
    var e = nearest(state);
    var input = { left: false, right: false, jump: false, action: false, sling: false };
    if (!e) return input;
    var dx = e.x - p.x;
    input.right = dx > 12;
    input.left = dx < -12;
    input.up = (e.y < p.y - 28 && p.onGround) || (p.y > 180);
    input.confirm = Math.abs(dx) < 32 && Math.abs(e.y - p.y) < 26;
    input.action = Math.abs(dx) > 46 && state.time % 20 === 0;
    return input;
  }

  function simulate() {
    var state = create();
    var f;
    for (f = 0; f < 14000 && !state.won && !state.lost; f++) update(state, bot(state));
    return { id: "sebus", won: !!state.won, lost: !!state.lost, time: state.time, note: state.note, stocks: state.stocks, wave: state.wave };
  }

  function drawFighter(ctx, ent, frame) {
    if (!ent.alive) return;
    if (ent.hurt > 0 && Math.floor(frame / 2) % 2 === 0) return;
    var opt = ent.kind === "ammon"
      ? { sprite: "ammon", robe: "#2c4c6e", hair: "#2a1a10", skin: "#e6b48a", trim: "#d8d2c4", sling: true, scale: 2 }
      : ent.kind === "chief"
        ? { sprite: "chief", robe: "#6b2a2a", hair: "#1a120c", skin: "#c48858", trim: "#e2b656", scale: 2 }
        : { sprite: "lamanite", robe: "#6b2a2a", hair: "#1a120c", skin: "#c48858", trim: "#e2b656", scale: 2 };
    if (ent.vx !== 0) { opt.walk = true; opt.frame = frame; }
    if (ent.attack > 4 && ent.attack < 12) opt.swing = true;
    if (ent.facing < 0) opt.flip = true;
    BoM.drawActor(ctx, Math.round(ent.x) - 6, Math.round(ent.y + ent.h - 32), opt);
    var label = ent.percent + "%";
    BoM.drawText(ctx, label, Math.round(ent.x) - 2, Math.round(ent.y) - 12, ent.kind === "ammon" ? "#f3ead7" : "#e2b656", 1);
  }

  function draw(ctx, state) {
    ctx.fillStyle = "#87b7d4";
    ctx.fillRect(0, 0, BoM.W, 78);
    ctx.fillStyle = "#5a9a62";
    ctx.fillRect(0, 62, BoM.W, 22);
    ctx.fillStyle = "#2f6a3a";
    ctx.fillRect(0, 74, BoM.W, 16);
    var i, rx;
    for (i = 0; i < 5; i++) {
      rx = 36 + i * 96;
      if (BoM.Sprites) BoM.Sprites.draw(ctx, "sheep", "idle", state.time + i, rx, 58, false, 1);
    }
    ctx.fillStyle = "#1a3358";
    ctx.fillRect(0, 90, BoM.W, BoM.H - 90);
    ctx.fillStyle = "#1e4c78";
    ctx.fillRect(0, 90, BoM.W, 18);
    for (i = 0; i < 16; i++) {
      ctx.fillStyle = "#2f6a3a";
      ctx.fillRect(12 + i * 30, 96, 3, 14 + (i % 3) * 4);
      ctx.fillRect(16 + i * 30, 100, 2, 10);
    }
    ctx.fillStyle = "#6e6458";
    ctx.fillRect(18, 118, 22, 12);
    ctx.fillRect(430, 124, 28, 14);
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    for (i = 0; i < 18; i++) ctx.fillRect((i * 40 + state.time) % BoM.W, 200 + (i % 3) * 10, 18, 2);
    for (i = 0; i < PLATS.length; i++) {
      var p = PLATS[i];
      ctx.fillStyle = "#6b4228";
      ctx.fillRect(p.x, p.y, p.w, p.h + 4);
      ctx.fillStyle = "#c4a574";
      ctx.fillRect(p.x, p.y, p.w, 4);
      ctx.fillStyle = "#8a5a32";
      var plank;
      for (plank = 0; plank < p.w; plank += 8) ctx.fillRect(p.x + plank, p.y + 4, 1, p.h);
    }
    for (i = 0; i < state.foes.length; i++) drawFighter(ctx, state.foes[i], state.time);
    drawFighter(ctx, state.player, state.time);
    for (i = 0; i < state.shots.length; i++) {
      ctx.fillStyle = "#f3ead7";
      ctx.fillRect(state.shots[i].x, state.shots[i].y, 4, 4);
    }
    for (i = 0; i < state.sparks.length; i++) {
      ctx.fillStyle = "#d8e6f2";
      ctx.fillRect(state.sparks[i].x, state.sparks[i].y, 2, 2);
    }
    ctx.fillStyle = "rgba(12,10,16,0.75)";
    ctx.fillRect(0, 0, BoM.W, 20);
    var s;
    for (s = 0; s < 3; s++) BoM.drawHeart(ctx, 8 + s * 12, 6, s < state.stocks);
    BoM.drawText(ctx, state.objective, 52, 6, "#f3ead7", 1);
    BoM.drawText(ctx, "Wave " + Math.min(state.wave + (state.spawned ? 1 : 0), state.waves.length) + "/" + state.waves.length, 370, 6, "#e2b656", 1);
    if (state.bannerT > 0) {
      ctx.fillStyle = "rgba(16,12,22,0.88)";
      ctx.fillRect(70, 28, 340, 18);
      BoM.drawTextCenter(ctx, state.banner, BoM.W / 2, 32, "#f3ead7", 1);
    }
    if (state.phase === "cleared") {
      ctx.fillStyle = "rgba(12,10,16,0.55)";
      ctx.fillRect(0, 0, BoM.W, BoM.H);
      BoM.drawTextCenter(ctx, "THEY FLEE THE WATER", BoM.W / 2, 110, "#e2b656", 2);
      BoM.drawTextCenter(ctx, "Z TO CONTINUE", BoM.W / 2, 140, "#f3ead7", 1);
    }
  }

  BoM.BRAWLS = { sebus: { id: "sebus", name: "The Waters of Sebus" } };
  BoM.Brawl = {
    create: create,
    update: update,
    draw: draw,
    bot: bot,
    simulate: simulate,
    current: null,
    start: function () {
      this.current = create();
      BoM.Audio.play("brawl");
      return this.current;
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
