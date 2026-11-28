/* Touch-only play on emulated phones. Serves the game itself and drives the on-screen controls. */
var http = require("http");
var fs = require("fs");
var path = require("path");
var playwright = require("playwright-core");

var root = path.join(__dirname, "..");
var artifacts = "/opt/cursor/artifacts";
var chromium = playwright.chromium;
var devices = playwright.devices;
var port = 8766;

function serve() {
  var types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".png": "image/png",
    ".webmanifest": "application/manifest+json"
  };
  return new Promise(function (resolve) {
    var server = http.createServer(function (req, res) {
      var url = decodeURIComponent(req.url.split("?")[0]);
      if (url === "/") url = "/index.html";
      var file = path.normalize(path.join(root, url));
      if (file.indexOf(root) !== 0) { res.writeHead(403); res.end(); return; }
      fs.readFile(file, function (err, data) {
        if (err) { res.writeHead(404); res.end("missing"); return; }
        res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
        res.end(data);
      });
    });
    server.listen(port, "127.0.0.1", function () { resolve(server); });
  });
}

function fail(msg) {
  console.error("FAIL " + msg);
  process.exitCode = 1;
  throw new Error(msg);
}

async function canvasPoint(page, x, y) {
  return page.evaluate(function (point) {
    var c = document.getElementById("c");
    var r = c.getBoundingClientRect();
    return {
      x: r.left + (point.x / c.width) * r.width,
      y: r.top + (point.y / c.height) * r.height
    };
  }, { x: x, y: y });
}

async function tapCanvas(page, x, y) {
  var p = await canvasPoint(page, x, y);
  await page.touchscreen.tap(p.x, p.y);
}

async function tapButton(page, selector) {
  var box = await page.locator(selector).boundingBox();
  if (!box) fail("no button " + selector);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

async function skipUntil(page, label, testFn, taps) {
  var i, ok, where;
  for (i = 0; i < taps; i++) {
    ok = await page.evaluate(testFn);
    if (ok) return;
    await tapCanvas(page, 240, 160);
    await page.waitForTimeout(50);
  }
  where = await page.evaluate(function () {
    return BoM.Game.mode + " ch " + BoM.Game.ch + " beat " + BoM.Game.beat;
  });
  fail(label + " stuck at " + where);
}

async function openPhone(browser, deviceName, landscape) {
  var device = devices[deviceName];
  if (!device) fail("missing device " + deviceName);
  var viewport = landscape
    ? { width: device.viewport.height, height: device.viewport.width }
    : device.viewport;
  var context = await browser.newContext({
    viewport: viewport,
    userAgent: device.userAgent,
    deviceScaleFactor: device.deviceScaleFactor,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: "block"
  });
  var page = await context.newPage();
  page.setDefaultTimeout(20000);
  await page.goto("http://127.0.0.1:" + port + "/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(250);
  return { context: context, page: page };
}

async function dismissGate(page) {
  var box = await page.locator("#gate").boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + 40);
  await page.waitForTimeout(200);
  var state = await page.evaluate(function () {
    var ctx = BoM.Audio.ensure();
    return { gesture: !!BoM.Game.needsGesture, audio: ctx ? ctx.state : "none" };
  });
  if (state.gesture) fail("tap to start did not dismiss");
  console.log("audio after tap: " + state.audio);
}

async function unlockChapters(page) {
  await page.evaluate(function () { BoM.Save.data.unlocked = BoM.CHAPTERS.length - 1; BoM.Save.data.sound = false; });
}

async function openChapter(page, index) {
  await tapCanvas(page, 240, 156);
  await page.waitForTimeout(200);
  var mode = await page.evaluate(function () { return BoM.Game.mode; });
  if (mode !== "chapters") fail("chapter list did not open, mode " + mode);
  var i;
  for (i = 0; i < index; i++) {
    await tapButton(page, "#touch .down");
    await page.waitForTimeout(70);
  }
  var point = await page.evaluate(function (target) {
    var start = Math.max(0, Math.min(BoM.Game.chapterMenu - 3, BoM.CHAPTERS.length - 6));
    return { menu: BoM.Game.chapterMenu, y: 40 + (target - start) * 32 + 12, start: start };
  }, index);
  if (point.menu !== index) fail("chapter cursor at " + point.menu + " start " + point.start);
  await tapCanvas(page, 180, point.y);
  await page.waitForTimeout(150);
}

async function holdPlay(page, kind, doneFn, ms) {
  var client = await page.context().newCDPSession(page);
  var jumpLatched = false;
  var attackLatched = false;
  var actionLatched = false;
  var started = Date.now();
  var lastX = -1;
  var stuck = 0;
  var active = false;
  var signature = "";
  while (Date.now() - started < ms) {
    var info = await page.evaluate(doneFn);
    if (info.done) {
      if (active) await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      return info;
    }
    if (info.lost) {
      if (active) await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      fail(kind + " lost at " + JSON.stringify(info));
    }
    if (kind === "laban" && info.x === lastX) stuck += 1;
    else stuck = 0;
    lastX = info.x;
    if (stuck > 90) fail(kind + " made no progress at " + info.x);
    var points = [];
    var id = 1;
    async function add(selector) {
      var box = await page.locator(selector).boundingBox();
      if (!box) fail("missing " + selector + " during " + kind);
      points.push({ id: id++, x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) });
    }
    if (info.advice) {
      if (info.advice.right) await add("#touch .right");
      if (info.advice.left) await add("#touch .left");
      var wantJump = !!(info.advice.jump || info.advice.up);
      var wantAttack = !!(info.advice.confirm || info.advice.attack);
      var wantAction = !!info.advice.action;
      if (wantJump && !jumpLatched) { await add("#touch .jump"); jumpLatched = true; }
      else jumpLatched = false;
      if (wantAttack && !attackLatched) { await add("#touch .atk"); attackLatched = true; }
      else attackLatched = false;
      if (wantAction && !actionLatched) { await add(kind === "brawl" ? "#touch .special" : "#touch .action"); actionLatched = true; }
      else actionLatched = false;
    } else {
      jumpLatched = false;
      attackLatched = false;
      actionLatched = false;
    }
    var nextSig = points.map(function (p) { return p.x + "," + p.y; }).join("|");
    if (nextSig !== signature) {
      if (active) await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      active = false;
      if (points.length) {
        await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: points });
        active = true;
      }
      signature = nextSig;
    }
    await page.waitForTimeout(32);
  }
  fail(kind + " was not finished in time");
}

async function main() {
  fs.mkdirSync(artifacts, { recursive: true });
  var server = await serve();
  var browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--no-sandbox", "--disable-gpu"] });
  try {
    var title = await openPhone(browser, "iPhone 13", false);
    var gateText = await title.page.evaluate(function () {
      return { gesture: BoM.Game.needsGesture, hidden: document.getElementById("gate").hidden };
    });
    if (!gateText.gesture || gateText.hidden) fail("title did not wait for a tap");
    await title.page.screenshot({ path: path.join(artifacts, "mobile-title-tap.png") });
    console.log("shot title");
    await title.context.close();

    var phone = await openPhone(browser, "iPhone 13", true);
    await dismissGate(phone.page);
    await phone.page.evaluate(function () { BoM.Save.data.sound = false; });
    await tapCanvas(phone.page, 240, 124);
    await skipUntil(phone.page, "jerusalem", function () {
      return BoM.Game.mode === "platform" && BoM.Game.levelId === "laban";
    }, 80);
    await phone.page.waitForTimeout(300);
    var controls = await phone.page.evaluate(function () {
      var pad = document.querySelector("#touch .right");
      return { hidden: document.getElementById("touch").hidden, pad: pad ? !pad.hidden : false };
    });
    if (controls.hidden || !controls.pad) fail("landscape controls hidden");
    await phone.page.screenshot({ path: path.join(artifacts, "mobile-landscape-laban.png") });
    console.log("shot landscape escape");
    var laban = await holdPlay(phone.page, "laban", function () {
      var s = BoM.Platform.current;
      var advice = s ? BoM.Platform.bot(s) : null;
      return {
        done: !!(s && (s.won || s.phase === "cleared")),
        lost: !!(s && s.lost),
        x: s ? s.player.x : 0,
        onGround: s ? s.player.onGround : true,
        advice: advice
      };
    }, 90000);
    console.log("jerusalem cleared x=" + laban.x);
    await phone.context.close();

    var pixel = await openPhone(browser, "Pixel 7", false);
    await dismissGate(pixel.page);
    await unlockChapters(pixel.page);
    await openChapter(pixel.page, 6);
    await skipUntil(pixel.page, "sidon", function () {
      return BoM.Game.mode === "tactics" && BoM.Game.levelId === "sidon";
    }, 40);
    await pixel.page.waitForTimeout(250);
    var tacticButtons = await pixel.page.evaluate(function () {
      function shown(sel) { var el = document.querySelector(sel); return !!(el && !el.hidden); }
      return shown("#touch .atk") && shown("#touch .wait") && shown("#touch .end") && shown("#touch .cancel");
    });
    if (!tacticButtons) fail("tactics buttons missing");
    var hero = await pixel.page.evaluate(function () {
      var u = BoM.Tactics.current.units.filter(function (unit) { return unit.id === "moroni"; })[0];
      return { x: 6 + u.x * 26 + 8, y: 26 + u.y * 26 + 8 };
    });
    await tapCanvas(pixel.page, hero.x, hero.y);
    await pixel.page.waitForTimeout(120);
    var plan = await pixel.page.evaluate(function () {
      var st = BoM.Tactics.current;
      var foes = st.units.filter(function (u) { return u.side === "enemy" && !u.dead; });
      var spot = null;
      var foe = null;
      var i, f, occ, unit;
      for (i = 0; i < st.range.length && !spot; i++) {
        for (f = 0; f < foes.length; f++) {
          if (Math.abs(foes[f].x - st.range[i].x) + Math.abs(foes[f].y - st.range[i].y) !== 1) continue;
          occ = false;
          for (unit = 0; unit < st.units.length; unit++) {
            if (!st.units[unit].dead && st.units[unit].id !== st.sel && st.units[unit].x === st.range[i].x && st.units[unit].y === st.range[i].y) occ = true;
          }
          if (!occ) { spot = st.range[i]; foe = foes[f]; break; }
        }
      }
      return {
        mode: st.mode,
        spot: spot && { x: 6 + spot.x * 26 + 8, y: 26 + spot.y * 26 + 8 },
        foe: foe && { x: 6 + foe.x * 26 + 8, y: 26 + foe.y * 26 + 8 }
      };
    });
    if (plan.mode !== "move" || !plan.spot || !plan.foe) fail("could not plan a tap attack " + JSON.stringify(plan));
    await tapCanvas(pixel.page, plan.spot.x, plan.spot.y);
    await pixel.page.waitForTimeout(120);
    await tapCanvas(pixel.page, plan.foe.x, plan.foe.y);
    await pixel.page.waitForTimeout(120);
    await pixel.page.screenshot({ path: path.join(artifacts, "mobile-portrait-tactics.png") });
    console.log("shot portrait tactics");
    var forecast = await pixel.page.evaluate(function () {
      var st = BoM.Tactics.current;
      return { mode: st.mode, anim: !!st.anim };
    });
    if (forecast.mode !== "act" || forecast.anim) fail("forecast tap struck too soon " + JSON.stringify(forecast));
    await tapCanvas(pixel.page, plan.foe.x, plan.foe.y);
    await pixel.page.waitForTimeout(150);
    var struck = await pixel.page.evaluate(function () { return !!BoM.Tactics.current.anim; });
    if (!struck) fail("second tap did not attack");
    console.log("sidon tap attack started");
    await pixel.context.close();

    var arena = await openPhone(browser, "Pixel 7", true);
    await dismissGate(arena.page);
    await unlockChapters(arena.page);
    await openChapter(arena.page, 5);
    await skipUntil(arena.page, "sebus", function () {
      return BoM.Game.mode === "brawl";
    }, 30);
    await arena.page.waitForSelector("#touch .atk", { state: "visible" });
    var wave = await holdPlay(arena.page, "brawl", function () {
      var s = BoM.Brawl.current;
      var advice = s ? BoM.Brawl.bot(s) : null;
      return {
        done: !!(s && (s.won || s.phase === "cleared")),
        lost: !!(s && s.lost),
        onGround: s ? s.player.onGround : true,
        advice: advice,
        x: s ? s.wave : 0
      };
    }, 90000);
    if (wave.x < 1) fail("sebus never left the first wave");
    console.log("sebus cleared through wave " + wave.x);
    await skipUntil(arena.page, "flocks", function () {
      return BoM.Game.mode === "puzzle";
    }, 80);
    var pathSteps = await arena.page.evaluate(function () { return BoM.Puzzle.solve(BoM.Puzzle.current); });
    if (!pathSteps) fail("stage 1 has no solution");
    var step, cell;
    for (step = 0; step < pathSteps.length; step++) {
      cell = await arena.page.evaluate(function (ch) {
        var s = BoM.Puzzle.current;
        var size = 26;
        var ox = Math.floor((480 - s.cols * size) / 2);
        var oy = 36;
        var dx = ch === "R" ? 1 : ch === "L" ? -1 : 0;
        var dy = ch === "D" ? 1 : ch === "U" ? -1 : 0;
        return { x: ox + (s.px + dx) * size + size / 2, y: oy + (s.py + dy) * size + size / 2 };
      }, pathSteps.charAt(step));
      await tapCanvas(arena.page, cell.x, cell.y);
      await arena.page.waitForTimeout(70);
    }
    var stage = await arena.page.evaluate(function () { return BoM.Puzzle.current.stageIndex; });
    if (stage < 1) fail("herding stage did not clear, still " + stage);
    console.log("herded stage 1 in " + pathSteps.length + " taps");
    await arena.context.close();

    var packed = await browser.newPage();
    await packed.goto("file://" + path.join(root, "book-of-mormon-8bit.html"), { waitUntil: "domcontentloaded" });
    await packed.waitForTimeout(300);
    var single = await packed.evaluate(function () {
      return { packed: window.BOM_PACKED === true, chapters: BoM.CHAPTERS.length, gesture: BoM.Game.needsGesture };
    });
    if (!single.packed || single.chapters !== 19 || !single.gesture) fail("single file did not boot " + JSON.stringify(single));
    console.log("single file boots from file://");
    console.log("mobile checks passed");
  } finally {
    await browser.close();
    server.close();
  }
  if (process.exitCode) process.exit(process.exitCode);
}

main().catch(function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
