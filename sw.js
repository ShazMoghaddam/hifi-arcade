// Offline play. On the first visit every file is saved to the device, so the arcade opens and
// plays with no signal. Each release has its own cache, named after its version: a new release
// saves its files, then clears out the old ones. tests/install.test.js checks this list against
// the repo, so no file can be forgotten.

const VERSION = "1.0.1";
const CACHE = `hifi-arcade-${VERSION}`;

const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/base.css",
  "css/dash.css",
  "css/finish.css",
  "css/themes/dash.css",
  "css/themes/tv.css",
  "css/themes/pocket.css",
  "css/tv.css",
  "css/pocket.css",
  "js/main.js",
  "js/audio.js",
  "js/storage.js",
  "js/install.js",
  "js/dash/dial-math.js",
  "js/dash/stitch.js",
  "js/dash/gauge.js",
  "js/dash/stations.js",
  "js/dash/tape.js",
  "js/dash/tuner.js",
  "js/engine/draw.js",
  "js/engine/input.js",
  "js/engine/screen.js",
  "js/games/brick-burst.js",
  "js/games/chopper.js",
  "js/games/lane-runner.js",
  "js/games/moon-hop.js",
  "js/looks/dash.js",
  "js/looks/pocket.js",
  "js/looks/tv.js",
  "js/pocket/lcd-digits.js",
  "js/share/card.js",
  "js/tv/channels.js",
  "js/tv/flap.js",
  "js/tv/knob.js",
  "assets/fonts/bebas-neue.woff2",
  "assets/fonts/jost-500.woff2",
  "assets/fonts/jost-600.woff2",
  "assets/fonts/michroma.woff2",
  "assets/fonts/oswald-500.woff2",
  "assets/fonts/space-mono-400.woff2",
  "assets/fonts/space-mono-700.woff2",
  "assets/fonts/vt323.woff2",
  "assets/fonts/yellowtail.woff2",
  "assets/icons/apple-touch-icon.png",
  "assets/icons/favicon.svg",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/maskable-192.png",
  "assets/icons/maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("hifi-arcade-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Saved copy first, so it opens instantly and offline; the network only for anything not saved.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      if (request.mode === "navigate") return caches.match("index.html").then((page) => page ?? fetch(request));
      return fetch(request);
    }),
  );
});
