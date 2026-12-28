/**
 * iOS/Android: guarda o mapa da etapa em ficheiros. O mapa (WebView) pede-os à app quando não há rede
 * — ver components/map/caminho-map.tsx.
 */
import { Directory, File, Paths } from "expo-file-system";
import type { Stage } from "@camino/data";
import { MAP_STYLE_URL, MAPLIBRE_CSS, MAPLIBRE_JS, MAPLIBRE_VERSION } from "@/components/map/map-script";
import { downloadAll, stageItems, tileJsonUrl, tileKey, type MapStyle } from "./offline-plan";

const dir = () => new Directory(Paths.document, "offline-map");
const fileFor = (key: string) => new File(dir(), key.replace(/^https:\/\//, "").replace(/[^a-zA-Z0-9.@-]+/g, "_"));

function ensureDir() {
  const d = dir();
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
}

async function save(url: string, key = url, refresh = false) {
  const file = fileFor(key);
  if (!refresh && file.exists) return file;
  return File.downloadFileAsync(url, file, { idempotent: true });
}

/** Biblioteca do mapa: fica guardada na primeira vez que o mapa abre com rede. null = usar a da rede. */
export async function mapLibrary(): Promise<{ js: string; css: string } | null> {
  try {
    ensureDir();
    const [js, css] = await Promise.all([save(MAPLIBRE_JS, `maplibre-${MAPLIBRE_VERSION}.js`), save(MAPLIBRE_CSS, `maplibre-${MAPLIBRE_VERSION}.css`)]);
    return { js: await js.text(), css: await css.text() };
  } catch {
    return null;
  }
}

export const hasOfflineMap = () => fileFor(MAP_STYLE_URL).exists;

/** Conteúdo guardado de um pedido do mapa, em base64; null se não estiver no telemóvel. */
export async function readOffline(url: string): Promise<string | null> {
  try {
    const file = fileFor(tileKey(url));
    return file.exists ? await file.base64() : null;
  } catch {
    return null;
  }
}

export async function prefetchStage(stage: Stage, onProgress?: (pct: number) => void): Promise<boolean> {
  try {
    ensureDir();
    if (!(await mapLibrary())) return false;
    const style = JSON.parse(await (await save(MAP_STYLE_URL, MAP_STYLE_URL, true)).text()) as MapStyle;
    const tileJson = tileJsonUrl(style);
    const template = (JSON.parse(await (await save(tileJson, tileJson, true)).text()) as { tiles: string[] }).tiles[0];
    await downloadAll(stageItems(stage, style, template), async ([url, key]) => { await save(url, key); }, onProgress);
    return true;
  } catch {
    return false;
  }
}
