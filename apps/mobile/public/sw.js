/* Camino+ service worker — app shell offline, biblioteca do mapa e mosaicos descarregados pelo utilizador.
 * Os mosaicos só são guardados a pedido (Mapa → Descarregar etapa), em "camino-tiles-v1", com limites — ver DATA_SOURCES.md. */
const SHELL = "camino-shell-v1";
const RUNTIME = "camino-runtime-v1";
const TILES = "camino-tiles-v1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(["/", "/manifest.webmanifest", "/icon-192.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  const keep = [SHELL, RUNTIME, TILES];
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !keep.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Navegação: rede primeiro, app shell em cache quando offline.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => { caches.open(SHELL).then((c) => c.put("/", r.clone())); return r; }).catch(() => caches.match("/")));
    return;
  }

  // Mosaicos OpenFreeMap: apenas servir o que o utilizador descarregou; não guardar navegação livre.
  if (url.hostname === "tiles.openfreemap.org") {
    e.respondWith(caches.open(TILES).then((c) => c.match(req).then((hit) => hit || fetch(req))));
    return;
  }

  // Biblioteca MapLibre (versão fixa), estilo e fontes do mapa, ficheiros estáticos da própria app: cache com atualização.
  const cacheable = url.origin === self.location.origin || url.hostname === "unpkg.com";
  if (!cacheable) return;
  e.respondWith(
    caches.open(RUNTIME).then((c) =>
      c.match(req).then((hit) => {
        const net = fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
        return hit || net;
      }),
    ),
  );
});
