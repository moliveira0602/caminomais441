import type { Stage } from "@camino/data";

/**
 * O que o mapa de uma etapa precisa para funcionar sem rede: ícones, letras e os mosaicos vetoriais
 * (zoom 7–14) do corredor da etapa. Volume baixo e por utilizador (termos da OpenFreeMap).
 * Partilhado entre a web (service worker) e as apps (ficheiros no telemóvel).
 */
const FONTS = ["Noto Sans Regular", "Noto Sans Bold", "Noto Sans Italic"];
const RANGES = ["0-255", "256-511", "8192-8447"];

function lon2x(lon: number, z: number) { return Math.floor(((lon + 180) / 360) * 2 ** z); }
function lat2y(lat: number, z: number) { const r = (lat * Math.PI) / 180; return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z); }

export type MapStyle = { sprite: string; glyphs: string; sources: Record<string, { url?: string }> };
/** [endereço a pedir, chave com que fica guardado] */
export type Item = [string, string];

/** O endereço dos mosaicos muda a cada versão do mapa: guardam-se e procuram-se sem a versão. */
export const tileKey = (url: string) => url.replace(/\/planet\/[^/]+\/(\d+\/\d+\/\d+\.pbf)$/, "/planet/_/$1");

export const tileJsonUrl = (style: MapStyle) => Object.values(style.sources).find((s) => s.url)!.url!;

export function stageItems(stage: Pick<Stage, "geometry">, style: MapStyle, tileTemplate: string): Item[] {
  const assets = [
    ...["", "@2x"].flatMap((d) => ["json", "png"].map((ext) => `${style.sprite}${d}.${ext}`)),
    ...FONTS.flatMap((f) => RANGES.map((range) => style.glyphs.replace("{fontstack}", encodeURIComponent(f)).replace("{range}", range))),
  ];
  const items = new Map<string, Item>(assets.map((u) => [u, [u, u]]));
  for (let z = 7; z <= 14; z++) {
    for (const [lon, lat] of stage.geometry) {
      const x = lon2x(lon, z), y = lat2y(lat, z);
      for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) {
        const url = tileTemplate.replace("{z}", String(z)).replace("{x}", String(x + dx)).replace("{y}", String(y + dy));
        const key = tileKey(url);
        if (!items.has(key)) items.set(key, [url, key]);
      }
    }
  }
  return [...items.values()];
}

/** Descarrega de 6 em 6; qualquer falha rejeita, para a etapa nunca ficar marcada como guardada sem o estar. */
export async function downloadAll(items: Item[], one: (item: Item) => Promise<void>, onProgress?: (pct: number) => void) {
  let done = 0;
  for (let i = 0; i < items.length; i += 6) {
    await Promise.all(items.slice(i, i + 6).map(async (item) => { await one(item); done++; }));
    onProgress?.(Math.round((done / items.length) * 100));
  }
}
