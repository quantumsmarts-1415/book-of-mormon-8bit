/* Browser bootstrap: canvas, keys, touch, and the animation loop. */
(function () {
  "use strict";
  var canvas = document.getElementById("c");
  var ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  BoM.ctx = ctx;
  var stage = document.getElementById("stage");
  var touch = document.getElementById("touch");
  var gate = document.getElementById("gate");

  function prevent(e) {
    var block = { ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Space: 1 };
    if (block[e.code]) e.preventDefault();
  }

  function unlock() {
    if (!BoM.Game.needsGesture) return;
    BoM.Audio.unlock();
    if (BoM.primeSpeech) BoM.primeSpeech();
    BoM.Game.needsGesture = false;
    if (gate) gate.hidden = true;
    BoM.Audio.play("title");
    syncUi();
  }

  window.addEventListener("keydown", function (e) {
    if (BoM.Game.needsGesture) {
      unlock();
      e.preventDefault();
      return;
    }
    if (!BoM.Input.keys[e.code]) BoM.Input.latch[e.code] = true;
    BoM.Input.keys[e.code] = true;
    BoM.Audio.ensure();
    prevent(e);
  });
  window.addEventListener("keyup", function (e) {
    BoM.Input.keys[e.code] = false;
    prevent(e);
  });
  window.addEventListener("blur", function () {
    BoM.Input.keys = {};
  });

  document.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
  window.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  function bindHold(btn) {
    var code = btn.getAttribute("data-k");
    if (!code) return;
    function down(e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* already captured */ }
      if (!BoM.Save.data.touch) {
        BoM.Save.data.touch = true;
        BoM.Save.store();
      }
      BoM.Audio.ensure();
      BoM.Input.keys[code] = true;
      BoM.Input.latch[code] = true;
      syncUi();
    }
    function up(e) {
      e.preventDefault();
      BoM.Input.keys[code] = false;
    }
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
  }

  var pads = document.querySelectorAll("#touch button, #btn-pause");
  for (var i = 0; i < pads.length; i++) bindHold(pads[i]);

  var muteBtn = document.getElementById("btn-mute");
  if (muteBtn) {
    muteBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (BoM.Game.needsGesture) unlock();
      BoM.Audio.ensure();
      BoM.toggleSound();
    });
  }

  function fullscreenEnabled() {
    var el = document.documentElement;
    return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled || el.requestFullscreen || el.webkitRequestFullscreen);
  }

  var fullBtn = document.getElementById("btn-full");
  if (fullBtn) {
    if (!fullscreenEnabled()) fullBtn.hidden = true;
    fullBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var el = document.documentElement;
      var active = document.fullscreenElement || document.webkitFullscreenElement;
      if (active) {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        return;
      }
      var req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen;
      if (req) {
        var done = req.call(el);
        if (done && done.catch) done.catch(function () {});
      }
    });
  }

  if (gate) {
    gate.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      unlock();
    });
  }

  function toCanvas(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / Math.max(1, r.width)),
      y: (e.clientY - r.top) * (canvas.height / Math.max(1, r.height))
    };
  }

  var drag = null;
  canvas.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    var p = toCanvas(e);
    drag = { id: e.pointerId, x: p.x, y: p.y, sx: p.x, sy: p.y, moved: false };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var p = toCanvas(e);
    var dx = p.x - drag.x;
    var dy = p.y - drag.y;
    if (Math.abs(p.x - drag.sx) + Math.abs(p.y - drag.sy) > 8) drag.moved = true;
    drag.x = p.x;
    drag.y = p.y;
    if (drag.moved && BoM.Game.mode === "tactics" && BoM.Tactics.pan) BoM.Tactics.pan(dx, dy);
  });
  function finishDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var p = e ? toCanvas(e) : { x: drag.x, y: drag.y };
    var pointer = { type: drag.moved ? "swipe" : "tap", x: p.x, y: p.y, dx: p.x - drag.sx, dy: p.y - drag.sy };
    drag = null;
    if (BoM.Game.needsGesture) {
      unlock();
      return;
    }
    var mode = BoM.Game.mode;
    var story = mode === "talk" || mode === "card" || mode === "end" || mode === "controls" || mode === "title" || mode === "chapters" || BoM.Game.overlay || BoM.Game.helpLock;
    if (story) {
      if (pointer.type === "swipe" && mode !== "chapters") return;
      BoM.Audio.ensure();
      BoM.Game.frame({
        left: false, right: false, up: false, down: false, jump: false, jumpHeld: false,
        confirm: false, cancel: false, action: false, attack: false, wait: false,
        undo: false, reset: false, endPhase: false, pause: false, mute: false,
        pointer: pointer
      });
      BoM.Input.end();
      return;
    }
    if (pointer.type === "tap" || mode === "puzzle" || mode === "stealth") BoM.Input.pointer = pointer;
  }
  canvas.addEventListener("pointerup", finishDrag);
  canvas.addEventListener("pointercancel", finishDrag);

  function profile() {
    if (!BoM.Game || BoM.Game.needsGesture) return "gate";
    var m = BoM.Game.mode;
    if (m === "talk" || m === "card" || m === "end" || m === "controls") return "story";
    if (m === "title" || m === "chapters") return "menu";
    if (m === "platform") {
      var s = BoM.Platform.current;
      return s && s.mode === "dodge" ? "dodge" : "run";
    }
    if (m === "brawl") return "brawl";
    if (m === "tactics") return "tactics";
    if (m === "puzzle" || m === "stealth") return "grid";
    return "menu";
  }

  function wantsTouch() {
    if (BoM.Save.data.touch) return true;
    if (navigator.maxTouchPoints > 0) return true;
    try { return window.matchMedia("(pointer: coarse)").matches; } catch (e) { return false; }
  }

  function layout() {
    if (!stage) return;
    var name = profile();
    var portrait = window.matchMedia("(orientation: portrait)").matches;
    var controls = touch && !touch.hidden && name !== "gate" && name !== "story";
    var cs = window.getComputedStyle(stage);
    var padL = parseFloat(cs.paddingLeft) || 0;
    var padR = parseFloat(cs.paddingRight) || 0;
    var padT = parseFloat(cs.paddingTop) || 0;
    var padB = parseFloat(cs.paddingBottom) || 0;
    var innerW = stage.clientWidth - padL - padR;
    var innerH = stage.clientHeight - padT - padB;
    var reserve = controls && portrait ? Math.min(240, Math.round(innerH * 0.4)) : 0;
    var availW = Math.max(1, innerW);
    var availH = Math.max(1, innerH - reserve);
    var scale = Math.min(availW / 480, availH / 270);
    var whole = Math.floor(scale);
    if (whole >= 1) scale = whole;
    var w = Math.max(1, Math.floor(480 * scale));
    var h = Math.max(1, Math.floor(270 * scale));
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    canvas.style.left = (padL + Math.floor((availW - w) / 2)) + "px";
    canvas.style.top = (padT + (portrait && controls ? 0 : Math.floor((availH - h) / 2))) + "px";
    var hud = document.getElementById("hud");
    if (hud) {
      var canvasBottom = parseFloat(canvas.style.top) + h;
      var roomBelow = stage.clientHeight - canvasBottom;
      if (portrait && roomBelow > 64) {
        hud.style.top = (canvasBottom + 6) + "px";
        hud.style.bottom = "auto";
      } else {
        hud.style.top = "";
        hud.style.bottom = "";
      }
    }
  }

  function syncUi() {
    var name = profile();
    var show = wantsTouch() && name !== "gate" && name !== "story";
    if (touch) touch.hidden = !show;
    var buttons = document.querySelectorAll("#touch [data-for]");
    var b, allow;
    for (b = 0; b < buttons.length; b++) {
      allow = (buttons[b].getAttribute("data-for") || "").split(" ");
      buttons[b].hidden = allow.indexOf(name) === -1;
    }
    var pause = document.getElementById("btn-pause");
    if (pause) pause.hidden = !(name === "run" || name === "dodge" || name === "brawl" || name === "tactics" || name === "grid" || name === "story");
    if (muteBtn) muteBtn.textContent = BoM.Save.data.sound ? "MUTE" : "SOUND";
    document.body.classList.toggle("portrait", window.matchMedia("(orientation: portrait)").matches);
    document.body.classList.toggle("side", name === "run" || name === "dodge" || name === "brawl");
    document.body.setAttribute("data-profile", name);
    layout();
  }

  window.addEventListener("resize", syncUi);
  window.addEventListener("orientationchange", syncUi);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncUi);

  BoM.Game.boot();
  var params = new URLSearchParams(location.search);
  var preview = params.get("preview");
  if (!preview) {
    BoM.Game.needsGesture = true;
    BoM.Audio.stop();
    if (gate) gate.hidden = false;
  } else if (gate) gate.hidden = true;

  if (preview === "laban" || preview === "voyage" || preview === "limhi" || preview === "hill") {
    BoM.Platform.start(preview);
    var s = BoM.Platform.current;
    var asked = parseInt(params.get("frames"), 10);
    var steps = asked > 0 ? asked : (preview === "laban" ? 160 : 280);
    for (var n = 0; n < steps; n++) BoM.Platform.update(s, BoM.Platform.bot(s));
    BoM.Game.mode = "platform";
    BoM.Game.freeze = true;
  } else if (preview === "brawl") {
    BoM.Brawl.start("sebus");
    var br = BoM.Brawl.current;
    for (var bi = 0; bi < 90; bi++) BoM.Brawl.update(br, BoM.Brawl.bot(br));
    BoM.Game.mode = "brawl";
    BoM.Game.freeze = true;
  } else if (preview === "flocks") {
    BoM.Puzzle.start();
    BoM.Game.mode = "puzzle";
    BoM.Game.freeze = true;
  } else if (preview === "sidon" || preview === "mulek" || preview === "cumeni" || preview === "zarahemla" || preview === "moroni" || preview === "striplings" || preview === "gidgiddoni") {
    BoM.Tactics.start(preview);
    BoM.Tactics.showRange(BoM.Tactics.current, preview === "striplings" ? "helaman" : preview === "gidgiddoni" ? "gid" : "moroni");
    BoM.Game.mode = "tactics";
    BoM.Game.freeze = true;
  } else if (preview === "cutin") {
    BoM.Tactics.start("sidon");
    var cut = BoM.Tactics.current;
    cut.anim = {
      att: "moroni", def: "zer", dmg: 6, counter: 2, canCounter: true,
      blow: { miss: false, crit: true, dealt: 12 },
      answer: { miss: false, crit: false, dealt: 2 },
      res: { counterHit: 70, counterCrit: 5 },
      frame: 18, applied: true
    };
    BoM.Game.mode = "tactics";
    BoM.Game.freeze = true;
  } else if (preview === "forecast") {
    BoM.Tactics.start("sidon");
    var fc = BoM.Tactics.current;
    var foe = null;
    var ui;
    for (ui = 0; ui < fc.units.length; ui++) if (fc.units[ui].side === "enemy") { foe = fc.units[ui]; break; }
    var hero = null;
    for (ui = 0; ui < fc.units.length; ui++) if (fc.units[ui].id === "moroni") hero = fc.units[ui];
    if (hero && foe) {
      hero.x = Math.max(0, foe.x - 1);
      hero.y = foe.y;
      fc.mode = "act";
      fc.sel = "moroni";
      fc.cursor = { x: foe.x, y: foe.y };
    }
    BoM.Game.mode = "tactics";
    BoM.Game.freeze = true;
  } else if (preview === "camp") {
    BoM.Stealth.start("amalickiah");
    BoM.Game.mode = "stealth";
    BoM.Game.freeze = true;
  } else if (preview === "samuel") {
    BoM.Platform.start("samuel");
    var d = BoM.Platform.current;
    for (var m = 0; m < 200; m++) BoM.Platform.update(d, BoM.Platform.bot(d));
    BoM.Game.mode = "platform";
    BoM.Game.freeze = true;
  } else if (preview === "talk") {
    BoM.Game.startChapter(0);
    BoM.Game.frame({ confirm: true, up: false, down: false, left: false, right: false, jump: false, cancel: false, action: false, endPhase: false, pause: false, mute: false });
    BoM.Game.freeze = true;
  }

  syncUi();

  if (!window.BOM_PACKED && (location.protocol === "http:" || location.protocol === "https:") && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  var last = performance.now();
  var acc = 0;
  function loop(now) {
    var dt = now - last;
    last = now;
    if (dt > 80) dt = 80;
    acc += dt;
    var step = 1000 / 60;
    var spins = 0;
    while (acc >= step && spins < 3) {
      if (!BoM.Game.freeze) BoM.Game.frame(BoM.readInput());
      BoM.Input.end();
      acc -= step;
      spins += 1;
    }
    ctx.save();
    if (BoM.fx && BoM.fx.shake > 0) {
      var mag = BoM.fx.shake;
      ctx.translate(((BoM.Game.time % 2) ? 1 : -1) * mag, ((BoM.Game.time % 3) ? 1 : -1) * mag);
      BoM.fx.shake -= 1;
    }
    BoM.Scenes.draw(ctx, BoM.Game);
    ctx.restore();
    syncUi();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.addEventListener("error", function (e) {
    try {
      ctx.fillStyle = "#3a1014";
      ctx.fillRect(0, 0, 480, 28);
      BoM.drawText(ctx, String(e.message || "error").slice(0, 70), 4, 8, "#f3ead7", 1);
    } catch (err) { /* ignore */ }
  });
})();
