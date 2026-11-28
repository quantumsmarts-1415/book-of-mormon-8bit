/* Title, chapters, narration, pause, and ending. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  var WHO = {
    Narrator: { sprite: "mormon", robe: "#3d4e73", hair: "#d8d0c4", skin: "#e6b48a", beard: true },
    Lehi: { sprite: "moroni", robe: "#6b3a28", hair: "#e6e0d4", skin: "#e0b48a", beard: true, trim: "#e2b656" },
    Nephi: { sprite: "nephi", robe: "#7a3030", hair: "#2a1a10", skin: "#e6b48a", trim: "#e2b656" },
    Alma: { sprite: "helaman", robe: "#3d4e73", hair: "#c8c0b0", skin: "#e6b48a", beard: true, trim: "#e2b656" },
    Moroni: { sprite: "moroni", robe: "#243e6a", hair: "#3a2414", skin: "#e0b090", trim: "#e2b656", cape: "#6b2430", helm: "#e2b656" },
    Helaman: { sprite: "helaman", robe: "#f3ead7", hair: "#c8c0b0", skin: "#e0b48a", beard: true, trim: "#e2b656" },
    Samuel: { sprite: "samuel", robe: "#f3ead7", hair: "#2a1a10", skin: "#c48858", trim: "#c44536" }
  };

  function band(ctx, y, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, y, BoM.W, h);
  }

  BoM.drawArt = function (ctx, name, frame, sacred) {
    frame = frame || 0;
    if (sacred || name === "light") {
      band(ctx, 0, 120, "#1a2744");
      band(ctx, 70, 50, "#243656");
      ctx.fillStyle = "rgba(226,182,86,0.18)";
      ctx.beginPath();
      ctx.arc(240, 78, 36 + (frame % 40 < 20 ? 0 : 2), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e2b656";
      ctx.fillRect(238, 40, 4, 70);
      ctx.fillRect(210, 74, 60, 3);
      return;
    }
    if (name === "dark") {
      band(ctx, 0, 120, "#0c0a10");
      ctx.fillStyle = "#1a1420";
      ctx.fillRect(0, 90, BoM.W, 30);
      return;
    }
    if (name === "star") {
      band(ctx, 0, 120, "#141a2e");
      ctx.fillStyle = "#f3ead7";
      ctx.fillRect(300, 36, 4, 4);
      ctx.fillRect(80, 28, 2, 2);
      ctx.fillRect(140, 50, 2, 2);
      ctx.fillStyle = "#e2b656";
      ctx.fillRect(230, 40, 6, 6);
      ctx.fillRect(226, 42, 14, 2);
      ctx.fillRect(232, 36, 2, 14);
      band(ctx, 96, 24, "#1c2838");
      return;
    }
    var sky = "#243656";
    var ground = "#3a4a38";
    if (name === "jerusalem") { sky = "#141a2e"; ground = "#3a342c"; }
    if (name === "desert" || name === "canyon") { sky = "#c4a07a"; ground = "#a87848"; }
    if (name === "sea" || name === "ship") { sky = "#1a3a5c"; ground = "#1e4c78"; }
    if (name === "night" || name === "ruins" || name === "wall") { sky = "#121826"; ground = "#2a3038"; }
    if (name === "oasis") { sky = "#87b7d4"; ground = "#2f6a3a"; }
    if (name === "temple" || name === "fort" || name === "field" || name === "land") { sky = "#87b7d4"; ground = "#6a8f4e"; }
    if (name === "plates") { sky = "#1a2744"; ground = "#3a342c"; }
    band(ctx, 0, 120, sky);
    band(ctx, 96, 24, ground);
    var i, x;
    if (name === "jerusalem") {
      ctx.fillStyle = "#6e6458";
      for (i = 0; i < 7; i++) {
        x = 30 + i * 62;
        ctx.fillRect(x, 70 - (i % 3) * 8, 28, 26 + (i % 3) * 8);
        ctx.fillStyle = "#e2b656";
        ctx.fillRect(x + 6, 78, 4, 6);
        ctx.fillStyle = "#6e6458";
      }
    } else if (name === "sea" || name === "ship") {
      ctx.fillStyle = "#6a4328";
      ctx.fillRect(160, 78, 160, 18);
      ctx.fillStyle = "#f3ead7";
      ctx.fillRect(230, 48, 4, 30);
      ctx.fillStyle = "#d8d2c4";
      ctx.beginPath();
      ctx.moveTo(234, 50);
      ctx.lineTo(270, 66);
      ctx.lineTo(234, 74);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.fillRect(0, 100 + (frame % 12), BoM.W, 3);
    } else if (name === "desert" || name === "canyon") {
      ctx.fillStyle = "#8d6238";
      ctx.beginPath();
      ctx.moveTo(40, 96);
      ctx.lineTo(120, 50);
      ctx.lineTo(200, 96);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(180, 96);
      ctx.lineTo(280, 40);
      ctx.lineTo(380, 96);
      ctx.fill();
    } else if (name === "wall") {
      ctx.fillStyle = "#6e6458";
      ctx.fillRect(40, 40, BoM.W - 80, 56);
      for (i = 0; i < 12; i++) ctx.fillRect(48 + i * 32, 32, 18, 10);
    } else if (name === "fort") {
      ctx.fillStyle = "#8d7a52";
      ctx.fillRect(70, 60, 340, 36);
      ctx.fillRect(90, 40, 20, 24);
      ctx.fillRect(360, 40, 20, 24);
      ctx.fillStyle = "#c44536";
      ctx.fillRect(200, 48, 18, 12);
    } else if (name === "plates") {
      ctx.fillStyle = "#5a4632";
      ctx.fillRect(190, 70, 100, 26);
      ctx.fillStyle = "#e2b656";
      ctx.fillRect(204, 58, 72, 10);
      ctx.fillRect(208, 50, 64, 8);
      ctx.fillStyle = "#f3ead7";
      ctx.fillRect(208, 50, 64, 2);
    } else if (name === "ruins") {
      ctx.fillStyle = "#4a4038";
      ctx.fillRect(60, 70, 30, 26);
      ctx.fillRect(100, 58, 16, 38);
      ctx.fillRect(300, 64, 40, 32);
      ctx.fillRect(360, 78, 24, 18);
    } else if (name === "temple") {
      ctx.fillStyle = "#d8d2c4";
      ctx.fillRect(190, 70, 100, 26);
      ctx.fillRect(200, 58, 80, 14);
      ctx.fillRect(230, 40, 20, 20);
    } else {
      ctx.fillStyle = "#2f6a3a";
      for (i = 0; i < 6; i++) {
        x = 40 + i * 70;
        ctx.fillRect(x + 8, 70, 6, 26);
        ctx.beginPath();
        ctx.arc(x + 11, 66, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (name === "night" || name === "ruins" || name === "wall" || name === "jerusalem") {
      ctx.fillStyle = "#f3ead7";
      ctx.fillRect(420, 18, 5, 5);
    }
  };

  function frameBox(ctx, x, y, w, h) {
    ctx.fillStyle = "rgba(16,12,22,0.92)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#e2b656";
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.strokeStyle = "#6b5430";
    ctx.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
  }

  var Talk = {
    pages: [],
    index: 0,
    shown: 0,
    who: "Narrator",
    art: "land",
    sacred: false,
    somber: false,
    time: 0,
    open: function (beat) {
      var pages = [];
      var paras = beat.paras || [];
      for (var p = 0; p < paras.length; p++) {
        var chunks = BoM.paginate(paras[p], 25, 5);
        for (var c = 0; c < chunks.length; c++) {
          pages.push({ lines: chunks[c], speech: c === 0 ? paras[p] : null });
        }
      }
      if (!pages.length) pages.push({ lines: ["..."], speech: null });
      this.pages = pages;
      this.index = 0;
      this.shown = 0;
      this.who = beat.who || "Narrator";
      this.art = beat.art || "land";
      this.sacred = !!beat.sacred;
      this.somber = !!beat.somber;
      this.time = 0;
      BoM.Audio.play(this.sacred || this.somber ? "hush" : "field");
      this.speakCurrent();
    },
    speakCurrent: function () {
      var page = this.pages[this.index];
      if (page && page.speech) BoM.speak(page.speech);
    },
    lengthOf: function () {
      var page = this.pages[this.index];
      if (!page) return 0;
      var n = 0;
      for (var i = 0; i < page.lines.length; i++) n += page.lines[i].length;
      return n;
    },
    revealed: function () { return this.shown >= this.lengthOf(); },
    revealAll: function () { this.shown = this.lengthOf(); },
    frame: function (input) {
      this.time += 1;
      if (!this.revealed()) this.shown += 2;
      if (input && input.confirm) {
        if (!this.revealed()) { this.revealAll(); return false; }
        this.index += 1;
        this.shown = 0;
        if (this.index >= this.pages.length) {
          BoM.hush();
          return true;
        }
        this.speakCurrent();
        if (!this.sacred) BoM.Audio.sfx("confirm");
      }
      return false;
    },
    draw: function (ctx) {
      if (this.somber && !this.sacred) {
        ctx.fillStyle = "#100e12";
        ctx.fillRect(0, 0, BoM.W, BoM.H);
      }
      BoM.drawArt(ctx, this.art, this.time, this.sacred);
      frameBox(ctx, 12, 108, BoM.W - 24, 150);
      if (!this.sacred) {
        var look = WHO[this.who] || WHO.Narrator;
        var portrait = {};
        for (var k in look) portrait[k] = look[k];
        portrait.scale = 3;
        BoM.drawActor(ctx, 26, 122, portrait);
        BoM.drawText(ctx, this.who, 26, 176, BoM.COL.gold, 1);
      } else {
        BoM.drawText(ctx, "Hold this quietly", 24, 150, BoM.COL.gold, 1);
      }
      var page = this.pages[this.index];
      var left = this.shown;
      var y = 122;
      var xText = this.sacred ? 28 : 150;
      if (page) {
        for (var i = 0; i < page.lines.length; i++) {
          var line = page.lines[i];
          var take = Math.max(0, Math.min(line.length, left));
          left -= line.length;
          if (take > 0) BoM.drawText(ctx, line.slice(0, take), xText, y, BoM.COL.cream, 2);
          y += 18;
        }
      }
      if (this.revealed() && Math.floor(this.time / 20) % 2 === 0) {
        BoM.drawText(ctx, "Z", BoM.W - 36, 236, BoM.COL.gold, 1);
      }
      if (!BoM.Save.data.sound) BoM.drawText(ctx, "MUTE", BoM.W - 48, 116, BoM.COL.gold, 1);
    }
  };

  function drawTitle(ctx, menu, time, gate) {
    BoM.drawArt(ctx, "plates", time, false);
    ctx.fillStyle = "rgba(10,8,16,0.78)";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    frameBox(ctx, 40, 18, 400, 236);
    BoM.drawTextCenter(ctx, "THE BOOK OF", BoM.W / 2, 36, BoM.COL.gold, 2);
    BoM.drawTextCenter(ctx, "MORMON", BoM.W / 2, 62, BoM.COL.cream, 4);
    BoM.drawTextCenter(ctx, "AN 8-BIT CHRONICLE", BoM.W / 2, 100, BoM.COL.gold, 1);
    var items = ["From the beginning", "Continue the record", "Chapters", "How to play"];
    var i;
    for (i = 0; i < items.length; i++) {
      var col = i === menu ? BoM.COL.gold : BoM.COL.cream;
      var prefix = i === menu ? "> " : "  ";
      BoM.drawTextCenter(ctx, prefix + items[i], BoM.W / 2, 124 + i * 16, col, 1);
    }
    var done = 0;
    var chs = BoM.CHAPTERS || [];
    for (i = 0; i < chs.length; i++) if (BoM.Save.data.done[chs[i].id]) done++;
    if (done >= chs.length && chs.length) {
      BoM.drawTextCenter(ctx, "The record is complete.", BoM.W / 2, 196, BoM.COL.gold, 1);
    }
    BoM.drawTextCenter(ctx, "A respectful retelling. Not an official", BoM.W / 2, 214, BoM.COL.dim, 1);
    BoM.drawTextCenter(ctx, "Church publication.", BoM.W / 2, 224, BoM.COL.dim, 1);
    if (!BoM.Save.data.sound) BoM.drawText(ctx, "MUTE", 52, 28, BoM.COL.gold, 1);
    if (gate) {
      ctx.fillStyle = "rgba(12,10,16,0.72)";
      ctx.fillRect(78, 186, 324, 26);
      BoM.drawTextCenter(ctx, "TAP TO START", BoM.W / 2, 194, BoM.COL.gold, 2);
    }
  }

  function drawChapters(ctx, index, eraseAsk) {
    ctx.fillStyle = "#140f1c";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    BoM.drawText(ctx, "CHAPTERS", 16, 10, BoM.COL.gold, 2);
    var chs = BoM.CHAPTERS;
    var windowStart = Math.max(0, Math.min(index - 3, chs.length - 6));
    var i, ch, y, locked, done;
    for (i = 0; i < 6 && windowStart + i < chs.length; i++) {
      ch = chs[windowStart + i];
      y = 40 + i * 32;
      locked = (windowStart + i) > BoM.Save.data.unlocked;
      done = !!BoM.Save.data.done[ch.id];
      var on = windowStart + i === index;
      ctx.fillStyle = on ? "#2a2418" : "#1a1420";
      ctx.fillRect(12, y, BoM.W - 24, 28);
      if (on) {
        ctx.strokeStyle = "#e2b656";
        ctx.strokeRect(12.5, y + 0.5, BoM.W - 25, 27);
      }
      var col = locked ? "#5a5048" : BoM.COL.cream;
      BoM.drawText(ctx, ch.book, 20, y + 4, BoM.COL.gold, 1);
      BoM.drawText(ctx, ch.title, 20, y + 15, col, 1);
      if (locked) BoM.drawText(ctx, "locked", BoM.W - 70, y + 10, "#5a5048", 1);
      else if (done) BoM.drawText(ctx, "kept", BoM.W - 52, y + 10, BoM.COL.green, 1);
    }
    if (eraseAsk) {
      ctx.fillStyle = "rgba(8,6,12,0.8)";
      ctx.fillRect(0, 0, BoM.W, BoM.H);
      frameBox(ctx, 60, 80, 360, 100);
      BoM.drawTextCenter(ctx, "Erase the saved record?", BoM.W / 2, 100, BoM.COL.cream, 1);
      BoM.drawTextCenter(ctx, "Z yes     X no", BoM.W / 2, 130, BoM.COL.gold, 1);
    } else {
      BoM.drawText(ctx, "Z open   X back   E erase", 16, 250, BoM.COL.dim, 1);
    }
  }

  function drawControls(ctx) {
    ctx.fillStyle = "#140f1c";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    BoM.drawText(ctx, "HOW TO PLAY", 16, 8, BoM.COL.gold, 2);
    var lines = [
      "Stories: Z, Enter, or Space advances the text.",
      "Journeys: Arrows or A D move. Z, Space, or W jumps.",
      "Down drops through a thin ledge.",
      "Sebus brawl: arrows move, up jumps, Z sword, X sling.",
      "Herding: arrows step. Sheep move away from you.",
      "Night maps: arrows step. Bushes hide. Z gives wine.",
      "Battles: Arrows move the cursor. Z confirms.",
      "X cancels. C ends your phase.",
      "Blue tiles are movement. Red tiles are attacks.",
      "The panel shows a forecast before you strike.",
      "Esc pauses. M mutes music, effects, and voice.",
      "Touch: pads, or tap a tile. Tap words to advance.",
      "Progress is kept in this browser.",
      "",
      "Z or X to return"
    ];
    for (var i = 0; i < lines.length; i++) BoM.drawText(ctx, lines[i], 16, 32 + i * 14, BoM.COL.cream, 1);
  }

  function drawCard(ctx, ch) {
    BoM.drawArt(ctx, "land", 0, false);
    ctx.fillStyle = "rgba(10,8,16,0.5)";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    frameBox(ctx, 36, 48, 408, 160);
    BoM.drawTextCenter(ctx, ch.book.toUpperCase(), BoM.W / 2, 68, BoM.COL.gold, 1);
    BoM.drawTextCenter(ctx, ch.title, BoM.W / 2, 92, BoM.COL.cream, 2);
    var lines = BoM.wrap(ch.blurb, 36);
    for (var i = 0; i < lines.length; i++) BoM.drawTextCenter(ctx, lines[i], BoM.W / 2, 124 + i * 14, BoM.COL.cream, 1);
    BoM.drawTextCenter(ctx, "Z TO BEGIN", BoM.W / 2, 176, BoM.COL.gold, 1);
  }

  function drawEnd(ctx, time) {
    ctx.fillStyle = "#140f1c";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    BoM.drawArt(ctx, "plates", time, false);
    ctx.fillStyle = "rgba(10,8,16,0.35)";
    ctx.fillRect(0, 120, BoM.W, 150);
    frameBox(ctx, 40, 130, 400, 110);
    BoM.drawTextCenter(ctx, "The record is sealed.", BoM.W / 2, 148, BoM.COL.gold, 2);
    BoM.drawTextCenter(ctx, "Ponder it. Ask God if it is true.", BoM.W / 2, 178, BoM.COL.cream, 1);
    BoM.drawTextCenter(ctx, "Z returns to the title.", BoM.W / 2, 204, BoM.COL.dim, 1);
  }

  function drawPause(ctx, menu) {
    ctx.fillStyle = "rgba(8,6,12,0.72)";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    frameBox(ctx, 140, 40, 200, 180);
    BoM.drawTextCenter(ctx, "PAUSED", BoM.W / 2, 54, BoM.COL.gold, 2);
    var items = ["Resume", "Retry level", BoM.Save.data.sound ? "Sound: on" : "Sound: off", "How to play", "Title"];
    for (var i = 0; i < items.length; i++) {
      var col = i === menu ? BoM.COL.gold : BoM.COL.cream;
      BoM.drawText(ctx, (i === menu ? "> " : "  ") + items[i], 160, 86 + i * 18, col, 1);
    }
  }

  function drawFail(ctx, menu) {
    ctx.fillStyle = "rgba(20,8,10,0.78)";
    ctx.fillRect(0, 0, BoM.W, BoM.H);
    frameBox(ctx, 120, 70, 240, 120);
    BoM.drawTextCenter(ctx, "THE WAY IS SHUT", BoM.W / 2, 86, BoM.COL.gold, 1);
    var items = ["Retry", "Chapters"];
    for (var i = 0; i < items.length; i++) {
      var col = i === menu ? BoM.COL.gold : BoM.COL.cream;
      BoM.drawTextCenter(ctx, (i === menu ? "> " : "  ") + items[i], BoM.W / 2, 120 + i * 20, col, 1);
    }
  }

  BoM.Scenes = {
    draw: function (ctx, game) {
      var mode = game.mode;
      if (mode === "platform" && BoM.Platform.current) BoM.Platform.draw(ctx, BoM.Platform.current);
      else if (mode === "tactics" && BoM.Tactics.current) BoM.Tactics.draw(ctx, BoM.Tactics.current);
      else if (mode === "brawl" && BoM.Brawl.current) BoM.Brawl.draw(ctx, BoM.Brawl.current);
      else if (mode === "puzzle" && BoM.Puzzle.current) BoM.Puzzle.draw(ctx, BoM.Puzzle.current);
      else if (mode === "stealth" && BoM.Stealth.current) BoM.Stealth.draw(ctx, BoM.Stealth.current);
      else if (mode === "talk") Talk.draw(ctx);
      else if (mode === "title") drawTitle(ctx, game.menu, game.time, game.needsGesture);
      else if (mode === "chapters") drawChapters(ctx, game.chapterMenu, game.eraseAsk);
      else if (mode === "controls") drawControls(ctx);
      else if (mode === "card") drawCard(ctx, BoM.CHAPTERS[game.ch]);
      else if (mode === "end") drawEnd(ctx, game.time);
      else {
        ctx.fillStyle = "#140f1c";
        ctx.fillRect(0, 0, BoM.W, BoM.H);
      }
      if (game.overlay === "pause") drawPause(ctx, game.pauseMenu || 0);
      if (game.overlay === "fail") drawFail(ctx, game.failMenu || 0);
      if (game.helpLock) {
        ctx.fillStyle = "rgba(8,6,12,0.8)";
        ctx.fillRect(0, 0, BoM.W, BoM.H);
        drawControls(ctx);
      }
    }
  };

  BoM.Talk = Talk;
})(typeof globalThis !== "undefined" ? globalThis : this);
