/**
 * @camino/data — dados reais e lógica de domínio partilhados entre a app (Expo) e a web (Next).
 * Todos os dados vêm de scripts/import-camino.mjs (ver DATA_SOURCES.md). Nada aqui é inventado:
 * campos sem fonte ficam a null e a interface mostra "sem informação verificada".
 */
import routeJson from "../data/portugues-central.json";
import poisJson from "../data/pois-portugues-central.json";

export type LngLat = [number, number];

export type Town = { id: string; name: string; country: "PT" | "ES"; point: LngLat; km: number; snapDistanceM: number };

export type Stage = {
  id: string;
  number: number;
  from: string;
  to: string;
  fromName: string;
  toName: string;
  distanceKm: number;
  startKm: number;
  endKm: number;
  ascentM: number | null;
  descentM: number | null;
  maxElevationM: number | null;
  /** [distância em metros desde o início da etapa, altitude em metros] */
  profile: [number, number][];
  geometry: LngLat[];
};

export type Route = {
  id: RouteId;
  name: string;
  from: string;
  to: string;
  distanceKm: number;
  verification: "osm_community" | "official" | "validated";
  note: string;
  source: { name: string; relation: number; url: string; license: string; attribution: string };
  elevationSource: { name: string; license: string; sampleStepM: number } | null;
  importedAt: string;
  towns: Town[];
  stages: Stage[];
};

export type PoiCategory = "accommodation" | "water" | "pharmacy" | "hospital" | "church" | "restaurant" | "supermarket" | "heritage";
export type AccommodationType = "albergue_public" | "albergue_private" | "hostel" | "hotel" | "guest_house" | "local_lodging" | "rural" | "other";

export type Poi = {
  id: string;
  category: PoiCategory;
  subtype: string | null;
  name: string | null;
  lon: number;
  lat: number;
  phone: string | null;
  website: string | null;
  email: string | null;
  openingHours: string | null;
  address: string | null;
  wheelchair: string | null;
  beds?: number | null;
  source: string;
  license: string;
  osmUrl: string;
  updatedAt: string;
  verification: "community" | "partner_verified" | "unverified";
  confidence: number;
  distanceToRouteM: number;
  routeKm: number;
};

export type RouteId = "portugues-central" | "portugues-costa" | "portugues-interior" | "variante-espiritual" | "frances" | "ingles" | "norte" | "primitivo" | "via-de-la-plata";

/** Catálogo de rotas. Só a Central tem dados importados nesta versão. */
export const ROUTE_CATALOG: { id: RouteId; name: string; status: "available" | "in_validation" | "planned"; approxKm?: number }[] = [
  { id: "portugues-central", name: "Caminho Português Central", status: "available" },
  { id: "portugues-costa", name: "Caminho Português da Costa", status: "in_validation" },
  { id: "variante-espiritual", name: "Variante Espiritual", status: "planned" },
  { id: "portugues-interior", name: "Caminho Português Interior", status: "planned" },
  { id: "frances", name: "Caminho Francês", status: "planned" },
  { id: "ingles", name: "Caminho Inglês", status: "planned" },
  { id: "norte", name: "Caminho do Norte", status: "planned" },
  { id: "primitivo", name: "Caminho Primitivo", status: "planned" },
  { id: "via-de-la-plata", name: "Via de la Plata", status: "planned" },
];

export const route = routeJson as unknown as Route;
export const poisMeta = poisJson as unknown as { importedAt: string; source: string; license: string; attribution: string; count: number; pois: Poi[] };
export const pois: Poi[] = poisMeta.pois;

export function getStage(n: number): Stage | undefined {
  return route.stages.find((s) => s.number === n);
}

/* ───────── geometria ───────── */
const R = 6371008.8;
const rad = (d: number) => (d * Math.PI) / 180;
export function haversine(a: LngLat, b: LngLat) {
  const dLat = rad(b[1] - a[1]), dLon = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Distância (m) de um ponto ao segmento mais próximo da etapa, e km percorridos nessa etapa. */
export function locateOnStage(stage: Stage, p: LngLat) {
  let best = Infinity, bestIdx = 0, acc = 0, accAtBest = 0;
  const g = stage.geometry;
  for (let i = 0; i < g.length - 1; i++) {
    const a = g[i], b = g[i + 1];
    const kx = Math.cos(rad(a[1])) * R * (Math.PI / 180), ky = R * (Math.PI / 180);
    const ax = a[0] * kx, ay = a[1] * ky, bx = b[0] * kx, by = b[1] * ky, px = p[0] * kx, py = p[1] * ky;
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L));
    const d = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    const seg = Math.sqrt(L);
    if (d < best) { best = d; bestIdx = i; accAtBest = acc + t * seg; }
    acc += seg;
  }
  const scale = acc > 0 ? (stage.distanceKm * 1000) / acc : 1; // corrige simplificação
  return { offRouteM: Math.round(best), doneKm: +((accAtBest * scale) / 1000).toFixed(2), segmentIndex: bestIdx };
}

/** Limiar a partir do qual a app sugere que o peregrino saiu do traçado. */
export const OFF_ROUTE_THRESHOLD_M = 120;

/* ───────── estimativas (fórmulas documentadas em PRODUCT_REQUIREMENTS.md) ───────── */
export type Pace = "relaxed" | "moderate" | "brisk";
export const PACE_KMH: Record<Pace, number> = { relaxed: 3.6, moderate: 4.3, brisk: 5.0 };

/** Tempo estimado em minutos: distância/ritmo + 1 h por cada 600 m de subida (regra de Naismith adaptada). */
export function estimateMinutes(distanceKm: number, ascentM: number | null, pace: Pace = "moderate") {
  const base = (distanceKm / PACE_KMH[pace]) * 60;
  const climb = ascentM ? (ascentM / 600) * 60 : 0;
  return Math.round(base + climb);
}

export type Difficulty = "easy" | "moderate" | "hard";
/** Esforço = km + subida/100 (km-esforço). <22 fácil, <32 média, ≥32 exigente. */
export function difficulty(distanceKm: number, ascentM: number | null): Difficulty {
  const effort = distanceKm + (ascentM ?? 0) / 100;
  return effort < 22 ? "easy" : effort < 32 ? "moderate" : "hard";
}

export function formatDuration(min: number) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h}h${m ? String(m).padStart(2, "0") : ""}` : `${m} min`;
}
export function formatKm(km: number, locale = "pt-PT") {
  return `${km.toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: km < 10 && km % 1 ? 1 : 0 })} km`;
}

/* ───────── planeador ───────── */
export type PlanDay = { day: number; date: string | null; kind: "walk" | "rest"; stages: number[]; fromName: string; toName: string; distanceKm: number; ascentM: number | null; minutes: number };

/**
 * Agrupa etapas consecutivas em dias, respeitando a distância diária pretendida.
 * Funde etapas curtas enquanto a soma não exceder 115% do alvo. Não divide etapas
 * (dividir exige pontos de pernoita verificados — ver ROADMAP).
 */
export function buildPlan(opts: { fromStage?: number; toStage?: number; dailyKm: number; pace: Pace; startDate?: string | null; restAfterDays?: number[] }): PlanDay[] {
  const from = opts.fromStage ?? 1, to = opts.toStage ?? route.stages.length;
  const stages = route.stages.filter((s) => s.number >= from && s.number <= to);
  const days: PlanDay[] = [];
  let cur: Stage[] = [];
  const flush = () => {
    if (!cur.length) return;
    const dist = +cur.reduce((a, s) => a + s.distanceKm, 0).toFixed(1);
    const asc = cur.every((s) => s.ascentM != null) ? cur.reduce((a, s) => a + (s.ascentM ?? 0), 0) : null;
    days.push({ day: days.length + 1, date: null, kind: "walk", stages: cur.map((s) => s.number), fromName: cur[0].fromName, toName: cur.at(-1)!.toName, distanceKm: dist, ascentM: asc, minutes: estimateMinutes(dist, asc, opts.pace) });
    cur = [];
  };
  for (const s of stages) {
    const sum = cur.reduce((a, x) => a + x.distanceKm, 0);
    if (cur.length && sum + s.distanceKm > opts.dailyKm * 1.15) flush();
    cur.push(s);
  }
  flush();
  // dias de descanso
  const rests = new Set(opts.restAfterDays ?? []);
  const out: PlanDay[] = [];
  for (const d of days) {
    out.push({ ...d, day: out.length + 1 });
    if (rests.has(d.day)) out.push({ day: out.length + 1, date: null, kind: "rest", stages: [], fromName: d.toName, toName: d.toName, distanceKm: 0, ascentM: 0, minutes: 0 });
  }
  if (opts.startDate) {
    const start = new Date(opts.startDate + "T00:00:00");
    out.forEach((d, i) => { const dt = new Date(start); dt.setDate(start.getDate() + i); d.date = dt.toISOString().slice(0, 10); });
  }
  return out;
}

/* ───────── POIs ───────── */
export function poisNear(p: LngLat, opts: { category?: PoiCategory | PoiCategory[]; radiusM?: number; limit?: number } = {}) {
  const cats = opts.category ? (Array.isArray(opts.category) ? opts.category : [opts.category]) : null;
  return pois
    .filter((x) => !cats || cats.includes(x.category))
    .map((x) => ({ poi: x, distanceM: Math.round(haversine(p, [x.lon, x.lat])) }))
    .filter((x) => x.distanceM <= (opts.radiusM ?? 5000))
    .sort((a, b) => a.distanceM - b.distanceM)
    .slice(0, opts.limit ?? 20);
}

/** POIs ao longo do traçado, entre dois km de referência. */
export function poisAlong(fromKm: number, toKm: number, opts: { category?: PoiCategory | PoiCategory[]; maxOffRouteM?: number } = {}) {
  const cats = opts.category ? (Array.isArray(opts.category) ? opts.category : [opts.category]) : null;
  return pois.filter((x) => (!cats || cats.includes(x.category)) && x.routeKm >= fromKm && x.routeKm <= toKm && x.distanceToRouteM <= (opts.maxOffRouteM ?? 10000));
}

export function getPoi(id: string) {
  return pois.find((p) => p.id === id);
}

/** Ponto da geometria da rota num dado km (interpolação ao nível da etapa). */
export function pointAtKm(km: number): LngLat {
  const st = route.stages.find((s) => km >= s.startKm && km <= s.endKm) ?? route.stages.at(-1)!;
  const local = Math.max(0, km - st.startKm);
  const g = st.geometry;
  let acc = 0;
  for (let i = 0; i < g.length - 1; i++) {
    const d = haversine(g[i], g[i + 1]) / 1000;
    if (acc + d >= local) return g[i + 1];
    acc += d;
  }
  return g.at(-1)!;
}
