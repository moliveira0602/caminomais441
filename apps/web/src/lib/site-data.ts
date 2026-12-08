/**
 * Dados do site — derivados de @camino/data (mesma fonte da app). Apenas no servidor:
 * os componentes cliente recebem resumos compactos (sem a base de POIs completa).
 */
import "server-only";
import { buildPlan, formatDuration, estimateMinutes, difficulty, ROUTE_CATALOG, route, poisMeta, type Pace } from "@camino/data";
import photoCredits from "../../../../packages/data/assets/photos/photos.json";

export type PhotoCredit = { id: string; file: string; title: string; author: string; license: string; licenseUrl: string | null; sourceUrl: string; width: number; height: number };
const credits = photoCredits as PhotoCredit[];

export function photo(id: string) {
  const c = credits.find((p) => p.id === id);
  if (!c) throw new Error(`fotografia em falta: ${id}`);
  return { src: `/photos/${c.file}`, ...c };
}
export const allPhotoCredits = credits;

export const routeSummary = {
  name: route.name,
  distanceKm: route.distanceKm,
  stagesCount: route.stages.length,
  ascentM: route.stages.reduce((a, s) => a + (s.ascentM ?? 0), 0),
  relation: route.source.relation,
  sourceUrl: route.source.url,
  importedAt: route.importedAt,
  poiCount: poisMeta.count,
};

/** Etapas resumidas + geometria simplificada (1 ponto a cada ~6) para o mapa do site. */
export const stagesForMap = route.stages.map((s) => ({
  number: s.number,
  fromName: s.fromName,
  toName: s.toName,
  distanceKm: s.distanceKm,
  ascentM: s.ascentM,
  minutes: estimateMinutes(s.distanceKm, s.ascentM, "moderate"),
  duration: formatDuration(estimateMinutes(s.distanceKm, s.ascentM, "moderate")),
  difficulty: difficulty(s.distanceKm, s.ascentM),
  geometry: s.geometry.filter((_, i, a) => i % 6 === 0 || i === a.length - 1).map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)] as [number, number]),
}));
export const townsForMap = route.towns.map((t) => ({ name: t.name, km: t.km, point: t.point, country: t.country }));

export const catalog = ROUTE_CATALOG;

/** Planos pré-calculados (10–40 km/dia × 3 ritmos) com o mesmo algoritmo da app. */
export function precomputedPlans() {
  const out: Record<string, { day: number; label: string; km: number; duration: string }[]> = {};
  for (const pace of ["relaxed", "moderate", "brisk"] as Pace[]) {
    for (let km = 12; km <= 40; km++) {
      out[`${pace}-${km}`] = buildPlan({ dailyKm: km, pace }).filter((d) => d.kind === "walk").map((d, i) => ({
        day: i + 1,
        label: `${d.fromName} → ${d.toName}`,
        km: d.distanceKm,
        duration: formatDuration(d.minutes),
      }));
    }
  }
  return out;
}
