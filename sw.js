/* Offline support: always try the network first, fall back to the last saved copy. */
const CACHE = "mp-v6";
self.addEventListener("install", (e) => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  if (e.request.url.includes("/audio/")) return;   // post readings stream straight from the server (range requests)
  // Pages and the article list are always re-checked with the server so news is never stale.
  const fresh = e.request.mode === "navigate" || e.request.url.includes("/js/data.js");
  e.respondWith(
    fetch(e.request, fresh ? { cache: "no-cache" } : {}).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: false }).then((r) => r || caches.match("index.html")))
  );
});
