import { useEffect, useRef } from "react";
import { View } from "react-native";
import { MAP_COLORS, MAP_JS, MAP_STYLE_URL, MAPLIBRE_CSS, MAPLIBRE_JS } from "./map-script";
import type { CaminoMapProps } from "./types";

type MapApi = { init: (c: HTMLElement, ml: unknown, o: unknown, emit: (m: { type: string; id?: string; message?: string }) => void) => void; update: (m: unknown) => void };
declare global { interface Window { CaminoMap?: MapApi; maplibregl?: unknown } }

let loader: Promise<void> | null = null;
function loadMapLibre() {
  if (loader) return loader;
  loader = new Promise<void>((resolve, reject) => {
    if (!document.querySelector(`link[href="${MAPLIBRE_CSS}"]`)) {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = MAPLIBRE_CSS; document.head.appendChild(l);
    }
    const s = document.createElement("script");
    s.src = MAPLIBRE_JS; s.async = true;
    s.onload = () => {
      if (!window.CaminoMap) { const code = document.createElement("script"); code.text = MAP_JS; document.head.appendChild(code); }
      resolve();
    };
    s.onerror = () => { loader = null; reject(new Error("maplibre-unavailable")); };
    document.head.appendChild(s);
  });
  return loader;
}

/** Web/PWA: mesmo script MapLibre, num <div>. */
export function CaminoMap(props: CaminoMapProps) {
  const host = useRef<React.ComponentRef<typeof View>>(null);
  const ready = useRef(false);
  const latest = useRef(props);
  useEffect(() => { latest.current = props; });
  const { currentStage, completed, track, pois, user, fitKey, locateKey, follow, directions, directionsFitKey } = props;

  useEffect(() => {
    let cancelled = false;
    const el = host.current as unknown as HTMLElement;
    loadMapLibre()
      .then(() => {
        if (cancelled || !window.CaminoMap) return;
        const p = latest.current;
        window.CaminoMap.init(el, window.maplibregl, { styleUrl: MAP_STYLE_URL, stages: p.stages, towns: p.towns, currentStage: p.currentStage, completed: p.completed, track: p.track, pois: p.pois, user: p.user, dir: p.directions ?? null, bottomPadding: p.bottomPadding }, (m) => {
          const cb = latest.current;
          if (m.type === "ready") { ready.current = true; cb.onReady?.(); }
          if (m.type === "pan") cb.onUserPan?.();
          if (m.type === "poi" && m.id) cb.onPoi?.(m.id);
          if (m.type === "town" && m.id) cb.onTown?.(m.id);
          if (m.type === "error") cb.onError?.(m.message ?? "error");
        });
      })
      .catch((e) => latest.current.onError?.(String(e)));
    return () => { cancelled = true; ready.current = false; el.innerHTML = ""; };
  }, []);

  useEffect(() => { if (ready.current) window.CaminoMap?.update({ type: "data", data: { currentStage, completed, track, pois } }); }, [currentStage, completed, track, pois]);
  useEffect(() => { if (ready.current) window.CaminoMap?.update({ type: "fit", bottomPadding: latest.current.bottomPadding }); }, [fitKey, currentStage]);
  useEffect(() => { if (ready.current) window.CaminoMap?.update({ type: "directions", dir: directions ?? null, fit: false }); }, [directions]);
  useEffect(() => { if (ready.current && directionsFitKey) window.CaminoMap?.update({ type: "fit", bottomPadding: latest.current.bottomPadding }); }, [directionsFitKey]);
  useEffect(() => { if (ready.current && user) window.CaminoMap?.update({ type: "user", user, center: !!follow }); }, [user]);
  useEffect(() => { if (ready.current && user && locateKey) window.CaminoMap?.update({ type: "user", user, center: true }); }, [locateKey]);

  return <View ref={host} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: MAP_COLORS.canvas }} accessibilityLabel="Mapa" />;
}
export type { CaminoMapProps };
