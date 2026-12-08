import type { Stage } from "@camino/data";

/**
 * Web/PWA: pede ao service worker para guardar os tiles vetoriais da etapa (zoom 10–14),
 * limitado ao corredor da etapa (~1–3 MB). Respeita os termos da OpenFreeMap (volume baixo, por utilizador).
 */
const TILEJSON = "https://tiles.openfreemap.org/planet";

function lon2x(lon: number, z: number) { return Math.floor(((lon + 180) / 360) * 2 ** z); }
function lat2y(lat: number, z: number) { const r = (lat * Math.PI) / 180; return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z); }

export async function prefetchStage(stage: Stage, onProgress?: (pct: number) => void): Promise<boolean> {
  try {
    const tj = await (await fetch(TILEJSON)).json();
    const template: string = tj.tiles[0];
    const urls = new Set<string>();
    for (let z = 10; z <= 14; z++) {
      for (const [lon, lat] of stage.geometry) {
        const x = lon2x(lon, z), y = lat2y(lat, z);
        for (const dx of z >= 13 ? [-1, 0, 1] : [0]) for (const dy of z >= 13 ? [-1, 0, 1] : [0]) urls.add(template.replace("{z}", String(z)).replace("{x}", String(x + dx)).replace("{y}", String(y + dy)));
      }
    }
    const list = [...urls];
    const cache = await caches.open("camino-tiles-v1");
    let done = 0;
    for (let i = 0; i < list.length; i += 6) {
      await Promise.all(list.slice(i, i + 6).map(async (u) => { if (!(await cache.match(u))) { const r = await fetch(u); if (r.ok) await cache.put(u, r); } done++; }));
      onProgress?.(Math.round((done / list.length) * 100));
    }
    return true;
  } catch {
    return false;
  }
}
