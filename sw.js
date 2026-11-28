/* Cache the multi-file game when it is served over http(s). file:// never registers this. */
var CACHE = "bom8-mobile-v2";
var FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./sw.js",
  "./css/game.css",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./js/engine.js",
  "./js/sprites.js",
  "./js/data.js",
  "./js/wars.js",
  "./js/story.js",
  "./js/platform.js",
  "./js/brawl.js",
  "./js/puzzle.js",
  "./js/stealth.js",
  "./js/tactics.js",
  "./js/scenes.js",
  "./js/game.js",
  "./js/main.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(FILES);
  }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) { return key !== CACHE; }).map(function (key) {
      return caches.delete(key);
    }));
  }).then(function () {
    return self.clients.claim();
  }));
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(caches.match(event.request).then(function (cached) {
    var network = fetch(event.request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
      }
      return response;
    }).catch(function () { return cached; });
    return cached || network;
  }));
});
