import type { Stage } from "@camino/data";

/**
 * Nativo (Expo Go): geometria, altimetria e POIs da etapa já vêm embutidos na app (offline).
 * O mapa base offline nativo exige development build + pacote de tiles (PMTiles) — ver ROADMAP.
 * Devolve false para indicar que apenas os dados (não o mapa base) ficam offline.
 */
export async function prefetchStage(_stage: Stage, onProgress?: (pct: number) => void): Promise<boolean> {
  onProgress?.(100);
  return false;
}
