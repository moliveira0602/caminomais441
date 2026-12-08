import { useCallback, useEffect, useRef, useState } from "react";
import * as Location from "expo-location";
import { usePilgrim } from "@/store/pilgrim";

export type PermissionState = "unknown" | "granted" | "denied";

/**
 * Localização em primeiro plano (sem GPS em segundo plano — exige development build; ver ARCHITECTURE.md).
 * `track=true` grava pontos no percurso da etapa (no máximo 1 a cada 15 s, precisão "balanced").
 */
export function useLocation({ watch = false, track = false }: { watch?: boolean; track?: boolean } = {}) {
  const [permission, setPermission] = useState<PermissionState>("unknown");
  const [error, setError] = useState<string | null>(null);
  const sub = useRef<Location.LocationSubscription | null>(null);
  const setLast = usePilgrim((s) => s.setLastLocation);
  const addPoint = usePilgrim((s) => s.addTrackPoint);
  const last = usePilgrim((s) => s.lastLocation);

  const request = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const ok = status === "granted";
      setPermission(ok ? "granted" : "denied");
      if (!ok) return null;
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const p = { lon: pos.coords.longitude, lat: pos.coords.latitude, accuracy: pos.coords.accuracy ?? null, at: pos.timestamp };
      setLast(p);
      return p;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return null;
    }
  }, [setLast]);

  useEffect(() => {
    Location.getForegroundPermissionsAsync().then(({ status }) => setPermission(status === "granted" ? "granted" : status === "denied" ? "denied" : "unknown")).catch(() => {});
  }, []);

  useEffect(() => {
    if (!watch || permission !== "granted") return;
    let cancelled = false;
    Location.watchPositionAsync({ accuracy: Location.Accuracy.Balanced, distanceInterval: 25, timeInterval: 15000 }, (pos) => {
      const p = { lon: pos.coords.longitude, lat: pos.coords.latitude, accuracy: pos.coords.accuracy ?? null, at: pos.timestamp };
      if (track) addPoint(p); else setLast(p);
    })
      .then((s) => { if (cancelled) s.remove(); else sub.current = s; })
      .catch((e) => setError(String(e)));
    return () => { cancelled = true; sub.current?.remove(); sub.current = null; };
  }, [watch, track, permission, addPoint, setLast]);

  return { permission, request, error, last };
}
