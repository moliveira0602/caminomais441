"use client";

import { useEffect, useRef, useState } from "react";
import { SHELL_PATH, SHELL_VIEWBOX } from "@camino/data/brand";

type StageLite = { number: number; fromName: string; toName: string; distanceKm: number; ascentM: number | null; duration: string; difficulty: string; geometry: [number, number][] };
type TownLite = { name: string; km: number; point: [number, number] };
type MapLib = { Map: new (o: object) => MapInst; Marker: new (o: object) => { setLngLat: (p: [number, number]) => { addTo: (m: MapInst) => void } }; NavigationControl: new (o?: object) => unknown };
type MapInst = { on: (e: string, cb: (...a: unknown[]) => void) => void; addSource: (id: string, s: object) => void; addLayer: (l: object) => void; fitBounds: (b: [[number, number], [number, number]], o?: object) => void; setFilter: (l: string, f: unknown) => void; addControl: (c: unknown, p?: string) => void; remove: () => void; resize: () => void };

const VERSION = "5.24.1";
const STYLE = "https://tiles.openfreemap.org/styles/liberty";
const DIFF = { easy: "Fácil", moderate: "Média", hard: "Exigente" } as Record<string, string>;

let loading: Promise<MapLib> | null = null;
function loadMapLibre(): Promise<MapLib> {
  const w = window as unknown as { maplibregl?: MapLib };
  if (w.maplibregl) return Promise.resolve(w.maplibregl);
  if (loading) return loading;
  return (loading = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = `https://unpkg.com/maplibre-gl@${VERSION}/dist/maplibre-gl.css`;
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = `https://unpkg.com/maplibre-gl@${VERSION}/dist/maplibre-gl.js`;
    s.onload = () => (w.maplibregl ? resolve(w.maplibregl) : reject(new Error("maplibre")));
    s.onerror = reject;
    document.head.appendChild(s);
  }));
}

function bounds(coords: [number, number][]): [[number, number], [number, number]] {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const [x, y] of coords) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  return [[a, b], [c, d]];
}

/** Mapa vetorial real (OpenFreeMap + traçado OSM) — nunca uma imagem estática. */
export function RouteMap({ stages, towns }: { stages: StageLite[]; towns: TownLite[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MapInst | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const all = stages.flatMap((s) => s.geometry);

  useEffect(() => {
    let cancelled = false;
    loadMapLibre().then((ml) => {
      if (cancelled || !el.current) return;
      const m = new ml.Map({ container: el.current, style: STYLE, bounds: bounds(all), fitBoundsOptions: { padding: 40 }, attributionControl: { compact: true }, cooperativeGestures: true });
      map.current = m;
      m.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
      m.on("load", () => {
        m.addSource("route", {
          type: "geojson",
          data: { type: "FeatureCollection", features: stages.map((s) => ({ type: "Feature", properties: { n: s.number }, geometry: { type: "LineString", coordinates: s.geometry } })) },
        });
        m.addLayer({ id: "route-casing", type: "line", source: "route", paint: { "line-color": "#ffffff", "line-width": 7 }, layout: { "line-cap": "round", "line-join": "round" } });
        m.addLayer({ id: "route", type: "line", source: "route", paint: { "line-color": "#064aa6", "line-width": 4 }, layout: { "line-cap": "round", "line-join": "round" } });
        m.addLayer({ id: "route-active", type: "line", source: "route", filter: ["==", ["get", "n"], -1], paint: { "line-color": "#ffc400", "line-width": 6 }, layout: { "line-cap": "round", "line-join": "round" } });
        for (const t of towns) {
          const node = document.createElement("div");
          node.title = t.name;
          node.setAttribute("aria-label", `${t.name}, km ${t.km}`);
          node.style.cssText = "width:26px;height:26px;border-radius:7px;background:#082747;display:grid;place-items:center;box-shadow:0 2px 6px rgb(0 0 0/.25);border:1.5px solid #fff";
          node.innerHTML = `<svg viewBox="${SHELL_VIEWBOX}" width="16" height="16"><path fill="#FFC400" fill-rule="evenodd" d="${SHELL_PATH}"/></svg>`;
          new ml.Marker({ element: node }).setLngLat(t.point).addTo(m);
        }
      });
    }).catch(() => setFailed(true));
    return () => { cancelled = true; map.current?.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const focus = (n: number | null) => {
    setActive(n);
    const m = map.current;
    if (!m) return;
    m.setFilter("route-active", ["==", ["get", "n"], n ?? -1]);
    const g = n ? stages.find((s) => s.number === n)!.geometry : all;
    m.fitBounds(bounds(g), { padding: 50, duration: 700 });
  };

  return (
    <div className="grid overflow-hidden rounded-xl border border-white/10 bg-navy-950 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="relative h-[420px] lg:h-[620px]">
        <div ref={el} className="h-full w-full" role="region" aria-label="Mapa do Caminho Português Central" />
        {failed ? <p className="absolute inset-0 grid place-items-center p-6 text-center text-white/80">Não foi possível carregar o mapa. Verifique a ligação.</p> : null}
      </div>
      <div className="max-h-[620px] overflow-y-auto border-t border-white/10 lg:border-l lg:border-t-0">
        <button type="button" onClick={() => focus(null)} className={`flex w-full items-center justify-between px-5 py-4 text-left text-[14px] font-semibold ${active == null ? "bg-white/10 text-white" : "text-white/75 hover:bg-white/5"}`}>
          Percurso completo <span className="tabular text-white/60">{stages.reduce((a, s) => a + s.distanceKm, 0).toFixed(1)} km</span>
        </button>
        <ol>
          {stages.map((s) => (
            <li key={s.number}>
              <button type="button" aria-pressed={active === s.number} onClick={() => focus(s.number)} className={`flex w-full gap-3 border-t border-white/5 px-5 py-3.5 text-left transition-colors ${active === s.number ? "bg-white/10" : "hover:bg-white/5"}`}>
                <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold ${active === s.number ? "bg-shell-500 text-navy-950" : "bg-white/10 text-white"}`}>{s.number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-white">{s.fromName} → {s.toName}</span>
                  <span className="tabular block text-[12.5px] text-white/60">{s.distanceKm} km · {s.duration} · +{s.ascentM ?? "—"} m · {DIFF[s.difficulty]}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
