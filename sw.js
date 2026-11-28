// Service worker: aplikacja działa offline. Najpierw sieć (świeże wersje), w razie braku – pamięć podręczna.
const CACHE = "english-coach-v5";
const FILES = [
  "./", "./index.html", "./css/style.css", "./manifest.webmanifest",
  "./js/app.js", "./js/content.js", "./js/store.js", "./js/session.js", "./js/srs.js",
  "./js/check.js", "./js/speech.js", "./js/ui.js", "./js/importer.js", "./js/chat.js", "./js/cards.js",
  "./data/words.js", "./data/phrases.js", "./data/grammar.js", "./data/lessons.js", "./data/advanced.js",
  "./icons/icon.svg", "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("./index.html")))
  );
});
