import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { haversine, type LngLat } from "@camino/data";

/** Rotas a pé: OpenStreetMap, motor OSRM do FOSSGIS (sem chave). A posição do utilizador é enviada a este serviço. */
const ENDPOINT = "https://routing.openstreetmap.de/routed-foot/route/v1/foot";
const TIMEOUT_MS = 12000;
/** Acima disto não faz sentido calcular um percurso a pé: mostra-se só a linha reta e um aviso. */
export const FAR_M = 150_000;
const REROUTE_OFF_M = 60;
const REROUTE_MIN_GAP_MS = 25000;

export type NavStep = { type: string; modifier?: string; name: string; distanceM: number; durationS: number; at: LngLat };
export type Directions = { line: LngLat[]; distanceM: number; durationS: number; steps: NavStep[]; source: "osrm" | "straight" };
export type Point = { lon: number; lat: number };

type OsrmStep = { maneuver: { type: string; modifier?: string; location: LngLat }; name?: string; distance: number; duration: number };
type OsrmRoute = { distance: number; duration: number; geometry: { coordinates: LngLat[] }; legs: { steps: OsrmStep[] }[] };

async function fetchRoute(from: Point, to: Point): Promise<Directions> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const url = `${ENDPOINT}/${from.lon.toFixed(6)},${from.lat.toFixed(6)};${to.lon.toFixed(6)},${to.lat.toFixed(6)}?overview=full&geometries=geojson&steps=true`;
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = (await res.json()) as { code: string; routes?: OsrmRoute[] };
    const r = j.routes?.[0];
    if (j.code !== "Ok" || !r) throw new Error(j.code);
    return {
      line: r.geometry.coordinates,
      distanceM: r.distance,
      durationS: r.duration,
      steps: r.legs.flatMap((l) => l.steps).map((s) => ({ type: s.maneuver.type, modifier: s.maneuver.modifier, name: s.name ?? "", distanceM: s.distance, durationS: s.duration, at: s.maneuver.location })),
      source: "osrm",
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Sem ligação ao serviço: linha reta até ao destino (assinalada como tal no ecrã). */
function straight(from: Point, to: Point): Directions {
  const d = haversine([from.lon, from.lat], [to.lon, to.lat]);
  const a: LngLat = [from.lon, from.lat], b: LngLat = [to.lon, to.lat];
  return {
    line: [a, b], distanceM: d, durationS: d / 1.25, source: "straight",
    steps: [{ type: "depart", name: "", distanceM: d, durationS: d / 1.25, at: a }, { type: "arrive", name: "", distanceM: 0, durationS: 0, at: b }],
  };
}

/** Distância (m) de p ao ponto mais próximo da linha e posição ao longo dela (m desde o início). */
function snap(line: LngLat[], cum: number[], p: Point) {
  let best = Infinity, along = 0, idx = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1];
    const mx = Math.cos((p.lat * Math.PI) / 180);
    const ax = a[0] * mx, ay = a[1], bx = b[0] * mx, by = b[1], px = p.lon * mx, py = p.lat;
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
    const q: LngLat = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const d = haversine([p.lon, p.lat], q);
    if (d < best) { best = d; idx = i; along = cum[i] + haversine(a, q); }
  }
  return { offM: best, alongM: along, index: idx };
}

/**
 * Rota a pé da posição atual até ao destino + progresso (distância que falta, próxima instrução, chegada).
 * Calcula quando há posição; recalcula sozinha se o utilizador sair da rota (no máximo a cada 25 s).
 */
export function useDirections(from: Point | null, to: Point) {
  const [dir, setDir] = useState<Directions | null>(null);
  const [loading, setLoading] = useState(false);
  const lastFetch = useRef(0);
  const busy = useRef(false);
  const fromRef = useRef(from);
  useEffect(() => { fromRef.current = from; });

  const calc = useCallback(async () => {
    const f = fromRef.current;
    if (!f || busy.current) return;
    busy.current = true; setLoading(true);
    try {
      if (haversine([f.lon, f.lat], [to.lon, to.lat]) > FAR_M) setDir(straight(f, to));
      else setDir(await fetchRoute(f, to));
    }
    catch { setDir(straight(f, to)); }
    finally { lastFetch.current = Date.now(); busy.current = false; setLoading(false); }
  }, [to]);

  const hasFrom = !!from;
  useEffect(() => { if (hasFrom && !dir) void calc(); }, [hasFrom, dir, calc]);

  const cum = useMemo(() => {
    if (!dir) return [0];
    const c = [0];
    for (let i = 1; i < dir.line.length; i++) c.push(c[i - 1] + haversine(dir.line[i - 1], dir.line[i]));
    return c;
  }, [dir]);

  const progress = useMemo(() => {
    if (!dir || !from) return null;
    const total = cum.at(-1) ?? 0;
    const s = snap(dir.line, cum, from);
    const remainingM = Math.max(0, total - s.alongM);
    // passo atual = o último cuja manobra já ficou para trás
    let cur = 0;
    for (let i = 0; i < dir.steps.length; i++) { if (snap(dir.line, cum, { lon: dir.steps[i].at[0], lat: dir.steps[i].at[1] }).alongM <= s.alongM + 8) cur = i; }
    const next = dir.steps[Math.min(cur + 1, dir.steps.length - 1)];
    const nextAlong = snap(dir.line, cum, { lon: next.at[0], lat: next.at[1] }).alongM;
    const toDest = haversine([from.lon, from.lat], [to.lon, to.lat]);
    return { offM: s.offM, remainingM, current: cur, next, distanceToNextM: Math.max(0, nextAlong - s.alongM), arrived: toDest < 25 || remainingM < 15 };
  }, [dir, cum, from, to]);

  // Saiu da rota → recalcula.
  const off = progress?.offM ?? 0;
  useEffect(() => {
    if (dir?.source === "osrm" && off > REROUTE_OFF_M && Date.now() - lastFetch.current > REROUTE_MIN_GAP_MS) void calc();
  }, [off, dir, calc]);

  return { dir, loading, progress, recalc: calc };
}
