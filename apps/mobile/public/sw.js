/* Camino+ service worker — a app inteira funciona sem rede (incluindo o SOS) e o mapa das etapas descarregadas.
 * VERSION e PRECACHE são preenchidos depois da exportação por scripts/precache-sw.mjs (npm run build:web).
 * Os mosaicos só são guardados a pedido (Mapa → Guardar etapa) — ver utils/offline.web.ts. */
const VERSION = "dev";
const PRECACHE = [];
const APP = `camino-app-${VERSION}`;
const RUNTIME = "camino-runtime-v2";
const TILES = "camino-tiles-v2";
const MAP_HOST = "tiles.openfreemap.org";
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener("install", (e) => {
  // Tudo ou nada: se um ficheiro falhar, a versão anterior continua ativa.
  e.waitUntil(caches.open(APP).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  const keep = [APP, RUNTIME, TILES];
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !keep.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

/** Rede primeiro, sem ficar pendurado em rede fraca; a cópia guardada é o recurso. */
async function networkFirst(req, fallback) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), NETWORK_TIMEOUT_MS);
  try {
    return await fetch(req, { signal: ctrl.signal });
  } catch (err) {
    const hit = await fallback();
    if (hit) return hit;
    return fetch(req);
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Navegação: a app é uma só página; offline serve-se a que foi guardada com esta versão.
  if (req.mode === "navigate") {
    e.respondWith(networkFirst(req, () => caches.match("/", { cacheName: APP })));
    return;
  }

  // Mapa: só se guarda o que o utilizador descarregou; a navegação livre não é guardada.
  if (url.hostname === MAP_HOST) {
    // O endereço dos mosaicos muda a cada versão do mapa: guardam-se e procuram-se sem a versão.
    const tile = url.pathname.match(/^\/planet\/[^/]+\/(\d+\/\d+\/\d+)\.pbf$/);
    const saved = (key) => caches.open(TILES).then((c) => c.match(key));
    if (tile) e.respondWith(saved(`${url.origin}/planet/_/${tile[1]}.pbf`).then((hit) => hit || fetch(req)));
    else if (url.pathname === "/planet" || url.pathname.startsWith("/styles/")) e.respondWith(networkFirst(req, () => saved(req.url)));
    else e.respondWith(saved(req.url).then((hit) => hit || fetch(req)));
    return;
  }

  // Ficheiros da app e biblioteca do mapa: primeiro o que está guardado.
  if (url.origin !== self.location.origin && url.hostname !== "unpkg.com") return;
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(RUNTIME).then((c) => c.put(req, copy)); }
      return r;
    })),
  );
});
