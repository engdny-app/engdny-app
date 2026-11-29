/* ENGDNY native shell service worker: keeps map tiles for offline use. App files are bundled in the APK. */
const CACHE = "engdny-n91", TILES = "engdny-tiles";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE && x !== TILES && x !== "engdny-pack").map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.hostname === "tile.openstreetmap.org") {
    e.respondWith(caches.open(TILES).then(async (c) => {
      const h = await c.match(r.url);
      if (h) return h;
      try {
        const res = await fetch(r.url, { mode: "cors" });
        if (res.ok) { c.put(r.url, res.clone()); c.keys().then((k) => { if (k.length > 1500) c.delete(k[0]); }); }
        return res;
      } catch (err) { return Response.error(); }
    }));
  }
});
