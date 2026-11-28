/* Core: palette, bitmap font, input, audio, speech, save, sprites. */
(function (global) {
  "use strict";
  var BoM = global.BoM || (global.BoM = {});

  BoM.W = 480;
  BoM.H = 270;
  BoM.TILE = 16;

  BoM.fx = { shake: 0 };
  BoM.COL = {
    bg: "#140f1c",
    cream: "#f3ead7",
    gold: "#e2b656",
    dim: "#8d7d68",
    red: "#c44536",
    blue: "#8ec8e6",
    green: "#7dba6a",
    ink: "#1a1420",
    navy: "#1c2744"
  };

  function glyph(rows) {
    var out = [];
    for (var i = 0; i < rows.length; i++) out.push(parseInt(rows[i], 2));
    return out;
  }

  BoM.FONT = {
    " ": glyph(["00000", "00000", "00000", "00000", "00000", "00000", "00000"]),
    "!": glyph(["00100", "00100", "00100", "00100", "00100", "00000", "00100"]),
    "'": glyph(["00100", "00100", "00000", "00000", "00000", "00000", "00000"]),
    ",": glyph(["00000", "00000", "00000", "00000", "00110", "00100", "01000"]),
    ".": glyph(["00000", "00000", "00000", "00000", "00000", "01100", "01100"]),
    "-": glyph(["00000", "00000", "00000", "11111", "00000", "00000", "00000"]),
    "?": glyph(["01110", "10001", "00001", "00010", "00100", "00000", "00100"]),
    ">": glyph(["00000", "10000", "01000", "00100", "01000", "10000", "00000"]),
    "<": glyph(["00000", "00001", "00010", "00100", "00010", "00001", "00000"]),
    "/": glyph(["00001", "00001", "00010", "00100", "01000", "10000", "10000"]),
    "+": glyph(["00000", "00100", "00100", "11111", "00100", "00100", "00000"]),
    "%": glyph(["11001", "11001", "00010", "00100", "01000", "10011", "10011"]),
    ":": glyph(["00000", "01100", "01100", "00000", "01100", "01100", "00000"]),
    ";": glyph(["00000", "01100", "01100", "00000", "01100", "01000", "10000"]),
    "(": glyph(["00010", "00100", "01000", "01000", "01000", "00100", "00010"]),
    ")": glyph(["01000", "00100", "00010", "00010", "00010", "00100", "01000"]),
    "0": glyph(["01110", "10001", "10011", "10101", "11001", "10001", "01110"]),
    "1": glyph(["00100", "01100", "00100", "00100", "00100", "00100", "01110"]),
    "2": glyph(["01110", "10001", "00001", "00010", "00100", "01000", "11111"]),
    "3": glyph(["11110", "00001", "00001", "01110", "00001", "00001", "11110"]),
    "4": glyph(["00010", "00110", "01010", "10010", "11111", "00010", "00010"]),
    "5": glyph(["11111", "10000", "11110", "00001", "00001", "10001", "01110"]),
    "6": glyph(["00110", "01000", "10000", "11110", "10001", "10001", "01110"]),
    "7": glyph(["11111", "00001", "00010", "00100", "01000", "01000", "01000"]),
    "8": glyph(["01110", "10001", "10001", "01110", "10001", "10001", "01110"]),
    "9": glyph(["01110", "10001", "10001", "01111", "00001", "00010", "01100"]),
    "A": glyph(["01110", "10001", "10001", "11111", "10001", "10001", "10001"]),
    "B": glyph(["11110", "10001", "10001", "11110", "10001", "10001", "11110"]),
    "C": glyph(["01110", "10001", "10000", "10000", "10000", "10001", "01110"]),
    "D": glyph(["11110", "10001", "10001", "10001", "10001", "10001", "11110"]),
    "E": glyph(["11111", "10000", "10000", "11110", "10000", "10000", "11111"]),
    "F": glyph(["11111", "10000", "10000", "11110", "10000", "10000", "10000"]),
    "G": glyph(["01110", "10001", "10000", "10111", "10001", "10001", "01111"]),
    "H": glyph(["10001", "10001", "10001", "11111", "10001", "10001", "10001"]),
    "I": glyph(["01110", "00100", "00100", "00100", "00100", "00100", "01110"]),
    "J": glyph(["00111", "00010", "00010", "00010", "10010", "10010", "01100"]),
    "K": glyph(["10001", "10010", "10100", "11000", "10100", "10010", "10001"]),
    "L": glyph(["10000", "10000", "10000", "10000", "10000", "10000", "11111"]),
    "M": glyph(["10001", "11011", "10101", "10101", "10001", "10001", "10001"]),
    "N": glyph(["10001", "11001", "10101", "10011", "10001", "10001", "10001"]),
    "O": glyph(["01110", "10001", "10001", "10001", "10001", "10001", "01110"]),
    "P": glyph(["11110", "10001", "10001", "11110", "10000", "10000", "10000"]),
    "Q": glyph(["01110", "10001", "10001", "10001", "10101", "10010", "01101"]),
    "R": glyph(["11110", "10001", "10001", "11110", "10100", "10010", "10001"]),
    "S": glyph(["01111", "10000", "10000", "01110", "00001", "00001", "11110"]),
    "T": glyph(["11111", "00100", "00100", "00100", "00100", "00100", "00100"]),
    "U": glyph(["10001", "10001", "10001", "10001", "10001", "10001", "01110"]),
    "V": glyph(["10001", "10001", "10001", "10001", "10001", "01010", "00100"]),
    "W": glyph(["10001", "10001", "10001", "10101", "10101", "10101", "01010"]),
    "X": glyph(["10001", "10001", "01010", "00100", "01010", "10001", "10001"]),
    "Y": glyph(["10001", "10001", "01010", "00100", "00100", "00100", "00100"]),
    "Z": glyph(["11111", "00001", "00010", "00100", "01000", "10000", "11111"]),
    "a": glyph(["00000", "00000", "01110", "00001", "01111", "10001", "01111"]),
    "b": glyph(["10000", "10000", "11110", "10001", "10001", "10001", "11110"]),
    "c": glyph(["00000", "00000", "01110", "10000", "10000", "10001", "01110"]),
    "d": glyph(["00001", "00001", "01111", "10001", "10001", "10001", "01111"]),
    "e": glyph(["00000", "00000", "01110", "10001", "11110", "10000", "01110"]),
    "f": glyph(["00110", "01001", "01000", "11100", "01000", "01000", "01000"]),
    "g": glyph(["00000", "00000", "01111", "10001", "01111", "00001", "01110"]),
    "h": glyph(["10000", "10000", "11110", "10001", "10001", "10001", "10001"]),
    "i": glyph(["00100", "00000", "01100", "00100", "00100", "00100", "01110"]),
    "j": glyph(["00010", "00000", "00110", "00010", "00010", "10010", "01100"]),
    "k": glyph(["10000", "10000", "10010", "10100", "11000", "10100", "10010"]),
    "l": glyph(["01100", "00100", "00100", "00100", "00100", "00100", "01110"]),
    "m": glyph(["00000", "00000", "11010", "10101", "10101", "10001", "10001"]),
    "n": glyph(["00000", "00000", "11110", "10001", "10001", "10001", "10001"]),
    "o": glyph(["00000", "00000", "01110", "10001", "10001", "10001", "01110"]),
    "p": glyph(["00000", "00000", "11110", "10001", "11110", "10000", "10000"]),
    "q": glyph(["00000", "00000", "01111", "10001", "01111", "00001", "00001"]),
    "r": glyph(["00000", "00000", "10110", "11001", "10000", "10000", "10000"]),
    "s": glyph(["00000", "00000", "01111", "10000", "01110", "00001", "11110"]),
    "t": glyph(["01000", "01000", "11100", "01000", "01000", "01001", "00110"]),
    "u": glyph(["00000", "00000", "10001", "10001", "10001", "10001", "01111"]),
    "v": glyph(["00000", "00000", "10001", "10001", "10001", "01010", "00100"]),
    "w": glyph(["00000", "00000", "10001", "10001", "10101", "10101", "01010"]),
    "x": glyph(["00000", "00000", "10001", "01010", "00100", "01010", "10001"]),
    "y": glyph(["00000", "00000", "10001", "10001", "01111", "00001", "01110"]),
    "z": glyph(["00000", "00000", "11111", "00010", "00100", "01000", "11111"])
  };

  BoM.textWidth = function (text, scale) {
    return String(text).length * 6 * (scale || 1);
  };

  BoM.drawText = function (ctx, text, x, y, color, scale) {
    var s = scale || 1;
    var str = String(text);
    var cx = x;
    var cy = y;
    function stamp(dx, dy, col) {
      ctx.fillStyle = col;
      var px = dx;
      var py = dy;
      for (var i = 0; i < str.length; i++) {
        var ch = str.charAt(i);
        if (ch === "\n") {
          px = dx;
          py += 8 * s;
          continue;
        }
        var g = BoM.FONT[ch] || BoM.FONT[ch.toUpperCase()];
        if (g) {
          for (var r = 0; r < 7; r++) {
            var bits = g[r];
            for (var c = 0; c < 5; c++) {
              if (bits & (1 << (4 - c))) ctx.fillRect(px + c * s, py + r * s, s, s);
            }
          }
        }
        px += 6 * s;
      }
    }
    stamp(x + s, y + s, "rgba(0,0,0,0.55)");
    stamp(x, y, color);
  };

  BoM.drawTextCenter = function (ctx, text, cx, y, color, scale) {
    var s = scale || 1;
    BoM.drawText(ctx, text, Math.round(cx - BoM.textWidth(text, s) / 2), y, color, s);
  };

  BoM.wrap = function (text, max) {
    var words = String(text).split(" ");
    var lines = [];
    var line = "";
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!w) continue;
      var trial = line ? line + " " + w : w;
      if (trial.length > max && line) {
        lines.push(line);
        line = w;
      } else line = trial;
    }
    if (line) lines.push(line);
    return lines;
  };

  BoM.paginate = function (text, maxChars, maxLines) {
    var lines = BoM.wrap(text, maxChars);
    var pages = [];
    for (var i = 0; i < lines.length; i += maxLines) pages.push(lines.slice(i, i + maxLines));
    if (!pages.length) pages.push([""]);
    return pages;
  };

  BoM.Input = {
    keys: {},
    prev: {},
    latch: {},
    pointer: null,
    down: function (code) { return !!this.keys[code]; },
    pressed: function (code) { return (!!this.keys[code] && !this.prev[code]) || !!this.latch[code]; },
    end: function () {
      this.prev = {};
      for (var k in this.keys) this.prev[k] = this.keys[k];
      this.latch = {};
    }
  };

  BoM.readInput = function () {
    var I = BoM.Input;
    var confirm = I.pressed("KeyZ") || I.pressed("Enter") || I.pressed("Space") || I.pressed("ButtonA");
    var pointer = I.pointer;
    I.pointer = null;
    return {
      left: I.down("ArrowLeft") || I.down("KeyA") || !!I.latch.ArrowLeft || !!I.latch.KeyA,
      right: I.down("ArrowRight") || I.down("KeyD") || !!I.latch.ArrowRight || !!I.latch.KeyD,
      up: I.down("ArrowUp") || I.down("KeyW") || !!I.latch.ArrowUp || !!I.latch.KeyW,
      down: I.down("ArrowDown") || I.down("KeyS") || !!I.latch.ArrowDown || !!I.latch.KeyS,
      jump: I.pressed("KeyZ") || I.pressed("Space") || I.pressed("ArrowUp") || I.pressed("KeyW") || I.pressed("ButtonA") || I.pressed("ButtonJump"),
      jumpHeld: I.down("KeyZ") || I.down("Space") || I.down("ArrowUp") || I.down("KeyW") || I.down("ButtonA") || I.down("ButtonJump"),
      confirm: confirm,
      cancel: I.pressed("KeyX") || I.pressed("Backspace") || I.pressed("ShiftLeft") || I.pressed("ButtonB"),
      action: I.pressed("KeyX") || I.pressed("ButtonB"),
      attack: I.pressed("ButtonAttack"),
      wait: I.pressed("ButtonWait"),
      undo: I.pressed("ButtonUndo"),
      reset: I.pressed("ButtonReset"),
      endPhase: I.pressed("KeyC") || I.pressed("ButtonC"),
      pause: I.pressed("Escape"),
      mute: I.pressed("KeyM"),
      pointer: pointer
    };
  };

  BoM.Save = {
    data: { unlocked: 0, done: {}, sound: true, touch: false },
    load: function () {
      try {
        if (typeof localStorage === "undefined") return;
        var raw = localStorage.getItem("bom8-chronicle");
        if (!raw) return;
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          this.data.unlocked = parsed.unlocked || 0;
          this.data.done = parsed.done || {};
          if (typeof parsed.sound === "boolean") this.data.sound = parsed.sound;
          if (typeof parsed.touch === "boolean") this.data.touch = parsed.touch;
        }
      } catch (e) { /* ignore broken saves */ }
    },
    store: function () {
      try {
        if (typeof localStorage === "undefined") return;
        localStorage.setItem("bom8-chronicle", JSON.stringify(this.data));
      } catch (e) { /* private mode */ }
    },
    erase: function () {
      this.data = { unlocked: 0, done: {}, sound: this.data.sound, touch: this.data.touch };
      this.store();
    }
  };

  BoM.Audio = (function () {
    var ctx = null;
    var master = null;
    var timer = null;
    var pattern = null;
    var pos = 0;
    var currentName = null;

    function freq(semi) {
      return 261.63 * Math.pow(2, semi / 12);
    }

    function ac() {
      var Ctor = null;
      if (typeof window !== "undefined") Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      if (!ctx) {
        ctx = new Ctor();
        master = ctx.createGain();
        master.gain.value = 0.07;
        master.connect(ctx.destination);
      }
      return ctx;
    }

    var TRACKS = {
      title: { tempo: 420, wave: "triangle", gain: 0.05, notes: [
        [0, 2], [2, 2], [4, 2], [7, 3], [4, 1], [2, 2], [0, 4],
        [4, 2], [7, 2], [9, 3], [7, 1], [4, 2], [2, 2], [0, 4],
        [-5, 2], [0, 2], [2, 2], [4, 4], [7, 2], [4, 2], [2, 4], [0, 4]
      ]},
      march: { tempo: 280, wave: "square", gain: 0.04, notes: [
        [0, 1], [0, 1], [7, 1], [0, 1], [4, 1], [0, 1], [7, 2],
        [-2, 1], [-2, 1], [5, 1], [-2, 1], [2, 1], [-2, 1], [5, 2],
        [0, 1], [4, 1], [7, 1], [12, 1], [7, 1], [4, 1], [0, 2]
      ]},
      field: { tempo: 360, wave: "triangle", gain: 0.045, notes: [
        [0, 2], [4, 2], [7, 2], [4, 2], [2, 2], [0, 2], [-3, 2], [0, 2],
        [4, 2], [5, 2], [7, 4], [4, 2], [2, 2], [0, 4]
      ]},
      battle: { tempo: 240, wave: "square", gain: 0.04, notes: [
        [-5, 1], [0, 1], [2, 1], [0, 1], [-5, 1], [0, 1], [4, 1], [0, 1],
        [-7, 1], [-3, 1], [0, 1], [-3, 1], [-7, 1], [-3, 1], [2, 1], [-3, 1],
        [-5, 1], [0, 1], [4, 1], [7, 1], [4, 1], [0, 1], [-5, 2]
      ]},
      hush: { tempo: 640, wave: "sine", gain: 0.035, notes: [
        [0, 4], [4, 4], [7, 6], [4, 2], [2, 4], [0, 8],
        [-5, 4], [0, 4], [2, 8], [0, 8]
      ]},
      ending: { tempo: 520, wave: "sine", gain: 0.04, notes: [
        [0, 3], [2, 3], [4, 3], [7, 5], [9, 3], [7, 3], [4, 3], [2, 3], [0, 8],
        [4, 3], [2, 3], [0, 6], [-5, 4], [0, 8]
      ]},
      brawl: { tempo: 210, wave: "square", gain: 0.04, notes: [
        [0, 1], [0, 1], [3, 1], [7, 1], [0, 1], [7, 1], [12, 2],
        [-2, 1], [3, 1], [5, 1], [10, 1], [7, 2], [3, 2]
      ]},
      night: { tempo: 480, wave: "triangle", gain: 0.035, notes: [
        [-5, 3], [0, 3], [3, 4], [0, 2], [-2, 4], [-5, 6],
        [0, 3], [3, 3], [7, 6], [3, 4]
      ]},
      herd: { tempo: 340, wave: "triangle", gain: 0.04, notes: [
        [0, 2], [4, 1], [7, 2], [4, 1], [2, 2], [4, 2], [0, 4],
        [7, 2], [9, 2], [7, 2], [4, 4]
      ]},
      desert: { tempo: 460, wave: "triangle", gain: 0.04, notes: [
        [0, 3], [3, 2], [5, 3], [3, 2], [0, 4], [-2, 3], [0, 5],
        [5, 2], [7, 3], [5, 2], [3, 4], [0, 6]
      ]},
      sea: { tempo: 400, wave: "sine", gain: 0.04, notes: [
        [-5, 3], [0, 2], [4, 3], [7, 4], [4, 2], [0, 3], [-5, 5],
        [0, 2], [2, 2], [4, 4], [2, 2], [0, 6]
      ]}
    };

    function tone(semi, beats, wave, gain) {
      var c = ac();
      if (!c || !BoM.Save.data.sound) return;
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = wave || "square";
      o.frequency.value = freq(semi);
      var now = c.currentTime;
      var dur = Math.max(0.08, beats * 0.14);
      g.gain.setValueAtTime(gain || 0.05, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g);
      g.connect(master);
      o.start(now);
      o.stop(now + dur + 0.02);
    }

    return {
      currentName: null,
      ensure: function () {
        var c = ac();
        if (!c) return null;
        if (c.state === "suspended") {
          var resumed = c.resume();
          if (resumed && resumed.catch) resumed.catch(function () {});
        }
        return c;
      },
      unlock: function () {
        var c = this.ensure();
        if (!c) return;
        try {
          var buf = c.createBuffer(1, 1, 22050);
          var src = c.createBufferSource();
          src.buffer = buf;
          src.connect(c.destination);
          src.start(0);
        } catch (e) { /* a silent buffer is only a nudge for iOS */ }
      },
      play: function (name) {
        if (!TRACKS[name]) name = "field";
        if (currentName === name && timer) return;
        this.stop();
        currentName = name;
        this.currentName = name;
        pattern = TRACKS[name];
        pos = 0;
        if (!ac() || !BoM.Save.data.sound) return;
        var self = this;
        timer = setInterval(function () {
          if (!pattern || !BoM.Save.data.sound) return;
          var n = pattern.notes[pos % pattern.notes.length];
          pos++;
          if (n[0] !== null) tone(n[0], n[1], pattern.wave, pattern.gain);
        }, pattern.tempo);
      },
      stop: function () {
        if (timer) clearInterval(timer);
        timer = null;
      },
      sfx: function (kind) {
        if (!BoM.Save.data.sound) return;
        if (kind === "jump") tone(12, 0.4, "square", 0.03);
        else if (kind === "hurt") tone(-12, 0.8, "sawtooth", 0.04);
        else if (kind === "coin") { tone(16, 0.3, "square", 0.03); tone(19, 0.4, "square", 0.03); }
        else if (kind === "confirm") tone(7, 0.4, "square", 0.03);
        else if (kind === "cancel") tone(-2, 0.3, "square", 0.025);
        else if (kind === "hit") tone(-8, 0.5, "square", 0.04);
        else if (kind === "win") { tone(0, 0.6, "triangle", 0.04); tone(4, 0.6, "triangle", 0.04); tone(7, 1, "triangle", 0.05); }
        else if (kind === "cursor") tone(0, 0.2, "square", 0.02);
        else if (kind === "stun") tone(10, 0.3, "square", 0.03);
        else if (kind === "step") tone(-4, 0.15, "square", 0.012);
        else if (kind === "spear") tone(4, 0.25, "square", 0.03);
      }
    };
  })();

  BoM.primeSpeech = function () {
    if (typeof speechSynthesis === "undefined" || typeof SpeechSynthesisUtterance === "undefined") return;
    try {
      if (speechSynthesis.getVoices) speechSynthesis.getVoices();
      var u = new SpeechSynthesisUtterance(" ");
      u.volume = 0.01;
      u.rate = 2;
      u.lang = "en-US";
      speechSynthesis.speak(u);
    } catch (e) { /* speech is optional */ }
  };

  BoM.speak = function (text) {
    if (!BoM.Save.data.sound) return;
    if (typeof speechSynthesis === "undefined" || typeof SpeechSynthesisUtterance === "undefined") return;
    try {
      if (speechSynthesis.paused && speechSynthesis.resume) speechSynthesis.resume();
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.rate = 0.96;
      u.pitch = 0.95;
      u.lang = "en-US";
      speechSynthesis.speak(u);
      if (BoM._speechKick) clearInterval(BoM._speechKick);
      BoM._speechKick = setInterval(function () {
        if (typeof speechSynthesis === "undefined" || !speechSynthesis.speaking) {
          clearInterval(BoM._speechKick);
          BoM._speechKick = null;
          return;
        }
        try {
          speechSynthesis.pause();
          speechSynthesis.resume();
        } catch (err) { /* ignore */ }
      }, 8000);
    } catch (e) { /* speech is optional */ }
  };

  BoM.hush = function () {
    if (typeof speechSynthesis !== "undefined") {
      try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
  };

  BoM.toggleSound = function () {
    BoM.Save.data.sound = !BoM.Save.data.sound;
    BoM.Save.store();
    if (!BoM.Save.data.sound) {
      BoM.Audio.stop();
      BoM.hush();
    } else if (BoM.Audio.currentName) {
      var name = BoM.Audio.currentName;
      BoM.Audio.currentName = null;
      BoM.Audio.play(name);
    }
  };

  BoM.drawActor = function (ctx, x, y, opt) {
    opt = opt || {};
    var s = opt.scale || 1;
    var skin = opt.skin || "#e6b48a";
    var hair = opt.hair || "#3a2414";
    var robe = opt.robe || "#243e6a";
    var trim = opt.trim || robe;
    var legs = opt.legs || "#241c16";
    var flipped = !!opt.flip;
    if (flipped) {
      ctx.save();
      ctx.translate(Math.round(x + 12 * s), Math.round(y));
      ctx.scale(-1, 1);
      x = 0;
      y = 0;
    }
    function px(px0, py, w, h, col) {
      if (!col) return;
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x + px0 * s), Math.round(y + py * s), w * s, h * s);
    }
    var step = opt.walk && ((opt.frame || 0) % 8 < 4) ? 1 : 0;
    px(3, 15, 6, 1, "rgba(0,0,0,0.35)");
    if (opt.helm) {
      px(2, 0, 8, 3, opt.helm);
      px(3, 3, 6, 1, opt.helm);
    } else {
      px(3, 1, 6, 3, hair);
      px(2, 2, 1, 2, hair);
      px(9, 2, 1, 2, hair);
    }
    px(3, 3, 6, 4, skin);
    px(4, 4, 1, 1, "#1a1420");
    px(7, 4, 1, 1, "#1a1420");
    if (opt.beard) px(3, 6, 6, 2, hair);
    px(2, 7, 8, 5, robe);
    px(2, 7, 8, 1, trim);
    px(1, 8, 1, 3, robe);
    px(10, 8, 1, 3, robe);
    if (opt.cape) px(0, 8, 2, 6, opt.cape);
    px(3, 12 + step, 2, 3, legs);
    px(7, 12, 2, 3 - step, legs);
    px(3, 15, 2, 1, "#5a4632");
    px(7, 15, 2, 1, "#5a4632");
    if (opt.bow) px(10, 7, 1, 6, "#c4a574");
    if (opt.sword || opt.swing) {
      var reach = opt.swing ? 8 : 5;
      px(11, 4, 1, reach, "#d5dbe4");
      px(10, 4, 3, 1, "#d4a84b");
    }
    if (opt.plates) {
      px(9, 9, 3, 3, "#e2b656");
      px(9, 9, 3, 1, "#f3ead7");
    }
    if (opt.sling) px(10, 10, 2, 1, "#6b4226");
    if (flipped) ctx.restore();
  };

  BoM.drawSheep = function (ctx, x, y) {
    ctx.fillStyle = "#f4f1e6";
    ctx.fillRect(x + 2, y + 3, 8, 5);
    ctx.fillStyle = "#1a1420";
    ctx.fillRect(x + 8, y + 2, 3, 3);
    ctx.fillRect(x + 3, y + 8, 2, 2);
    ctx.fillRect(x + 7, y + 8, 2, 2);
    ctx.fillStyle = "#e6b48a";
    ctx.fillRect(x + 9, y + 3, 1, 1);
  };

  BoM.drawHeart = function (ctx, x, y, full) {
    ctx.fillStyle = full ? "#c44536" : "#3a2a32";
    ctx.fillRect(x + 1, y, 2, 1);
    ctx.fillRect(x + 4, y, 2, 1);
    ctx.fillRect(x, y + 1, 7, 2);
    ctx.fillRect(x + 1, y + 3, 5, 1);
    ctx.fillRect(x + 2, y + 4, 3, 1);
    ctx.fillRect(x + 3, y + 5, 1, 1);
  };

  BoM.rectHit = function (a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  };

  BoM.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
})(typeof globalThis !== "undefined" ? globalThis : this);
