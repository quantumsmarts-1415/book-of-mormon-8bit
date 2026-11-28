/* Scene flow. DOM-free so a playtest can walk the whole record. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  var G = BoM.Game = {
    mode: "title",
    menu: 0,
    ch: 0,
    beat: 0,
    overlay: null,
    pauseMenu: 0,
    failMenu: 0,
    chapterMenu: 0,
    eraseAsk: false,
    helpLock: false,
    hold: { up: 0, down: 0 },
    lock: 0,
    time: 0,
    levelId: null
  };

  function chapter() { return BoM.CHAPTERS[G.ch]; }
  function beat() { return chapter() ? chapter().beats[G.beat] : null; }

  function playSystem(mode) {
    if (mode === "tactics") return BoM.Tactics;
    if (mode === "brawl") return BoM.Brawl;
    if (mode === "puzzle") return BoM.Puzzle;
    if (mode === "stealth") return BoM.Stealth;
    if (mode === "platform") return BoM.Platform;
    return null;
  }

  function enter() {
    var b = beat();
    if (!b) { finishChapter(); return; }
    if (b.type === "talk") {
      BoM.Talk.open(b);
      G.mode = "talk";
    } else if (b.type === "play") {
      G.levelId = b.level;
      var sys = playSystem(b.mode) || BoM.Platform;
      sys.start(b.level);
      G.mode = playSystem(b.mode) ? b.mode : "platform";
    } else if (b.type === "end") {
      G.mode = "end";
      BoM.Audio.play("ending");
    }
  }

  function finishChapter() {
    var c = chapter();
    if (c) BoM.Save.data.done[c.id] = true;
    var next = G.ch + 1;
    if (c && next < BoM.CHAPTERS.length) {
      BoM.Save.data.unlocked = Math.max(BoM.Save.data.unlocked || 0, next);
      BoM.Save.store();
      G.ch = next;
      G.beat = 0;
      G.mode = "card";
      G.overlay = null;
      BoM.Audio.play("title");
    } else {
      if (BoM.CHAPTERS.length) BoM.Save.data.unlocked = BoM.CHAPTERS.length - 1;
      BoM.Save.store();
      G.mode = "title";
      G.menu = 0;
      G.overlay = null;
      BoM.hush();
      BoM.Audio.play("title");
    }
  }

  G.startChapter = function (i) {
    G.ch = i;
    G.beat = 0;
    G.mode = "card";
    G.overlay = null;
    G.helpLock = false;
    BoM.Audio.play("title");
  };

  G.finishLevelForTest = function () {
    G.beat += 1;
    enter();
  };

  function blankInput(input) {
    return {
      left: false, right: false, up: false, down: false, jump: false,
      confirm: false, cancel: false, action: false, endPhase: false,
      pause: false, mute: false, attack: false, wait: false, undo: false, reset: false
    };
  }

  function chapterWindow(index) {
    var n = BoM.CHAPTERS.length;
    return Math.max(0, Math.min(index - 3, n - 6));
  }

  function absorbPointer(input) {
    var p = input.pointer;
    if (!p) return;
    var story = G.mode === "talk" || G.mode === "card" || G.mode === "end" || G.mode === "controls";
    var menu = G.mode === "title" || G.mode === "chapters" || G.overlay || G.helpLock;
    if (!story && !menu) return;
    if (p.type === "swipe" && G.mode === "chapters" && !G.overlay && !G.helpLock) {
      if (Math.abs(p.dy) >= Math.abs(p.dx) && Math.abs(p.dy) > 12) {
        if (p.dy < 0) input.down = true;
        else input.up = true;
      }
      input.pointer = null;
      return;
    }
    if (p.type !== "tap") {
      input.pointer = null;
      return;
    }
    input.pointer = null;
    if (G.helpLock) { input.confirm = true; return; }
    if (G.overlay === "pause") {
      var pi = Math.round((p.y - 86) / 18);
      if (pi >= 0 && pi < 5 && p.x > 130 && p.x < 360) G.pauseMenu = pi;
      input.confirm = true;
      return;
    }
    if (G.overlay === "fail") {
      G.failMenu = p.y >= 140 ? 1 : 0;
      input.confirm = true;
      return;
    }
    if (story) { input.confirm = true; return; }
    if (G.mode === "title") {
      var ti = Math.round((p.y - 124) / 16);
      if (ti >= 0 && ti < 4 && p.y >= 112 && p.y <= 188 && p.x > 50 && p.x < 430) {
        G.menu = ti;
        input.confirm = true;
      }
      return;
    }
    if (G.mode === "chapters") {
      if (G.eraseAsk) {
        input.confirm = p.x < BoM.W / 2;
        if (p.x >= BoM.W / 2) input.cancel = true;
        return;
      }
      var row = Math.floor((p.y - 40) / 32);
      if (row < 0 || row > 5 || p.y > 40 + row * 32 + 28) return;
      var idx = chapterWindow(G.chapterMenu) + row;
      if (idx < 0 || idx >= BoM.CHAPTERS.length) return;
      G.chapterMenu = idx;
      if (idx <= (BoM.Save.data.unlocked || 0)) input.confirm = true;
      else BoM.Audio.sfx("cancel");
    }
  }

  function stepped(input, axis) {
  if (!input[axis]) { G.hold[axis] = 0; return false; }
  G.hold[axis] = (G.hold[axis] || 0) + 1;
  return G.hold[axis] === 1 || (G.hold[axis] > 16 && G.hold[axis] % 6 === 0);
}

function handleTitle(input) {
    var items = 4;
    if (stepped(input, "up")) { G.menu = (G.menu + items - 1) % items; BoM.Audio.sfx("cursor"); }
    else if (stepped(input, "down")) { G.menu = (G.menu + 1) % items; BoM.Audio.sfx("cursor"); }
    else if (input.confirm) {
      BoM.Audio.sfx("confirm");
      if (G.menu === 0) G.startChapter(0);
      else if (G.menu === 1) {
        var idx = -1;
        var i;
        for (i = 0; i < BoM.CHAPTERS.length; i++) {
          if (!BoM.Save.data.done[BoM.CHAPTERS[i].id]) { idx = i; break; }
        }
        if (idx < 0) { G.mode = "chapters"; G.chapterMenu = 0; }
        else G.startChapter(idx);
      } else if (G.menu === 2) { G.mode = "chapters"; G.chapterMenu = 0; G.eraseAsk = false; }
      else G.mode = "controls";
    }
  }

  function handleChapters(input) {
    if (G.eraseAsk) {
      if (input.confirm) { BoM.Save.erase(); G.eraseAsk = false; G.chapterMenu = 0; }
      else if (input.cancel) G.eraseAsk = false;
      return;
    }
    var n = BoM.CHAPTERS.length;
    if (stepped(input, "up")) { G.chapterMenu = (G.chapterMenu + n - 1) % n; BoM.Audio.sfx("cursor"); }
    else if (stepped(input, "down")) { G.chapterMenu = (G.chapterMenu + 1) % n; BoM.Audio.sfx("cursor"); }
    else if (input.cancel) { G.mode = "title"; BoM.Audio.play("title"); }
    else if (input.confirm) {
      if (G.chapterMenu <= BoM.Save.data.unlocked) {
        BoM.Audio.sfx("confirm");
        G.startChapter(G.chapterMenu);
      } else BoM.Audio.sfx("cancel");
    } else if (BoM.Input.pressed("KeyE")) {
      G.eraseAsk = true;
    }
  }

  function handlePause(input) {
    var items = 5;
    if (stepped(input, "up")) { G.pauseMenu = (G.pauseMenu + items - 1) % items; BoM.Audio.sfx("cursor"); }
    else if (stepped(input, "down")) { G.pauseMenu = (G.pauseMenu + 1) % items; BoM.Audio.sfx("cursor"); }
    else if (input.cancel) G.overlay = null;
    else if (input.confirm) {
      if (G.pauseMenu === 0) G.overlay = null;
      else if (G.pauseMenu === 1) {
        G.overlay = null;
        if (playSystem(G.mode) || G.mode === "talk") enter();
      } else if (G.pauseMenu === 2) BoM.toggleSound();
      else if (G.pauseMenu === 3) G.helpLock = true;
      else {
        G.overlay = null;
        G.mode = "title";
        G.menu = 0;
        BoM.hush();
        BoM.Audio.play("title");
      }
    }
  }

  function handleFail(input) {
    if (stepped(input, "up") || stepped(input, "down")) { G.failMenu = G.failMenu ? 0 : 1; BoM.Audio.sfx("cursor"); }
    else if (input.confirm) {
      if (G.failMenu === 0) { G.overlay = null; enter(); }
      else {
        G.overlay = null;
        G.mode = "chapters";
        G.chapterMenu = G.ch;
        G.eraseAsk = false;
      }
    }
  }

  G.frame = function (input) {
    input = input || blankInput();
    G.time += 1;
    if (G.needsGesture) return;
    absorbPointer(input);
    if (input.mute) BoM.toggleSound();
    if (G.lock > 0) {
      G.lock -= 1;
      input = blankInput();
    }
    if (G.helpLock) {
      if (input.confirm || input.cancel) G.helpLock = false;
      return;
    }
    var canPause = G.mode !== "title" && G.mode !== "chapters" && G.mode !== "controls" && G.mode !== "card";
    if (input.pause && canPause) {
      if (G.overlay === "pause") G.overlay = null;
      else if (!G.overlay) { G.overlay = "pause"; G.pauseMenu = 0; }
      return;
    }
    if (G.overlay === "pause") { handlePause(input); return; }
    if (G.overlay === "fail") { handleFail(input); return; }

    if (G.mode === "title") handleTitle(input);
    else if (G.mode === "chapters") handleChapters(input);
    else if (G.mode === "controls") { if (input.confirm || input.cancel) G.mode = "title"; }
    else if (G.mode === "card") { if (input.confirm) enter(); }
    else if (G.mode === "talk") {
      if (BoM.Talk.frame(input)) { G.beat += 1; enter(); }
    } else if (playSystem(G.mode)) {
      var sys = playSystem(G.mode);
      var ps = sys.current;
      if (ps && ps.phase === "cleared") {
        ps.clearWait = (ps.clearWait || 0) + 1;
        if (input.pointer && input.pointer.type === "tap") input.confirm = true;
        if (input.confirm && ps.clearWait > 12) {
          if (G.mode === "tactics" && BoM.Tactics.grantGrowth) BoM.Tactics.grantGrowth(ps);
          G.beat += 1;
          enter();
        }
      } else if (ps) {
        sys.update(ps, input);
        if (ps.lost && !ps.anim) { G.overlay = "fail"; G.failMenu = 0; G.lock = 10; }
      }
    } else if (G.mode === "end") {
      if (input.confirm) finishChapter();
    }
  };

  G.boot = function () {
    BoM.Save.load();
    G.mode = "title";
    G.menu = 0;
    G.overlay = null;
    G.time = 0;
    BoM.Audio.play("title");
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
