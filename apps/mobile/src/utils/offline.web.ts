import type { Stage } from "@camino/data";
import { MAP_STYLE_URL } from "@/components/map/map-script";
import { downloadAll, stageItems, tileJsonUrl, type MapStyle } from "./offline-plan";

/** Web/PWA: guarda o mapa da etapa na cache que o service worker (public/sw.js) consulta sem rede. */
const CACHE = "camino-tiles-v2";

export async function prefetchStage(stage: Stage, onProgress?: (pct: number) => void): Promise<boolean> {
  try {
    const cache = await caches.open(CACHE);
    const save = async (url: string, key = url) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      await cache.put(key, r.clone());
      return r;
    };
    const style = (await (await save(MAP_STYLE_URL)).json()) as MapStyle;
    const template = ((await (await save(tileJsonUrl(style))).json()) as { tiles: string[] }).tiles[0];
    await downloadAll(stageItems(stage, style, template), async ([url, key]) => { if (!(await cache.match(key))) await save(url, key); }, onProgress);
    return true;
  } catch {
    return false;
  }
}
