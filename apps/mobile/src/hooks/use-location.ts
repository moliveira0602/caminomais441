import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import * as Location from "expo-location";
import { usePilgrim } from "@/store/pilgrim";

export type PermissionState = "unknown" | "granted" | "denied";
/** Motivo pelo qual não há posição: guia a mensagem mostrada ao peregrino. */
export type GpsIssue = "denied" | "off" | "unavailable" | "timeout";

/** A permissão é partilhada: pedir no mapa liberta logo o seguimento global (LocationTracker). */
let sharedPermission: PermissionState = "unknown";
const permissionSubs = new Set<(p: PermissionState) => void>();
function publishPermission(p: PermissionState) {
  if (p === sharedPermission) return;
  sharedPermission = p;
  permissionSubs.forEach((fn) => fn(p));
}
const fromStatus = (s: Location.PermissionStatus): PermissionState => (s === "granted" ? "granted" : s === "denied" ? "denied" : "unknown");

const FIX_TIMEOUT_MS = 20000;
const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  new Promise<T>((resolve, reject) => {
    const id = setTimeout(() => reject(new Error("timeout")), ms);
    p.then((v) => { clearTimeout(id); resolve(v); }, (e) => { clearTimeout(id); reject(e); });
  });

const toPoint = (pos: Location.LocationObject) => ({ lon: pos.coords.longitude, lat: pos.coords.latitude, accuracy: pos.coords.accuracy ?? null, at: pos.timestamp });

function classify(e: unknown): GpsIssue {
  const m = (e instanceof Error ? e.message : String(e)).toLowerCase();
  if (m.includes("timeout") || m.includes("timed out")) return "timeout";
  if (m.includes("denied") || m.includes("permission")) return "denied";
  if (m.includes("services") || m.includes("disabled") || m.includes("settings")) return "off";
  return "unavailable";
}

/**
 * Localização em primeiro plano (sem GPS em segundo plano — exige development build; ver ARCHITECTURE.md).
 *  - `watch`: segue a posição enquanto o ecrã está ativo.
 *  - `track`: além disso grava pontos no percurso da etapa (no máximo 1 a cada 15 s) e usa precisão alta.
 */
export function useLocation({ watch = false, track = false }: { watch?: boolean; track?: boolean } = {}) {
  const [permission, setPermission] = useState<PermissionState>(sharedPermission);
  const [issue, setIssue] = useState<GpsIssue | null>(null);
  const sub = useRef<Location.LocationSubscription | null>(null);
  const setLast = usePilgrim((s) => s.setLastLocation);
  const addPoint = usePilgrim((s) => s.addTrackPoint);
  const last = usePilgrim((s) => s.lastLocation);

  useEffect(() => {
    permissionSubs.add(setPermission);
    return () => { permissionSubs.delete(setPermission); };
  }, []);

  /** Lê o estado atual sem mostrar o diálogo (útil ao abrir a app e ao voltar das definições). */
  const refreshPermission = useCallback(() => {
    Location.getForegroundPermissionsAsync().then(({ status }) => {
      const p = fromStatus(status);
      publishPermission(p);
      setPermission(p);
      if (p === "granted") setIssue((i) => (i === "denied" ? null : i));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    refreshPermission();
    const s = AppState.addEventListener("change", (st) => { if (st === "active") refreshPermission(); });
    return () => s.remove();
  }, [refreshPermission]);

  /** Pede permissão (se preciso) e devolve uma posição. Mostra primeiro a última conhecida, depois a fresca. */
  const request = useCallback(async () => {
    setIssue(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const p = fromStatus(status);
      publishPermission(p);
      setPermission(p);
      if (p !== "granted") { setIssue("denied"); return null; }

      if (Platform.OS !== "web" && !(await Location.hasServicesEnabledAsync().catch(() => true))) { setIssue("off"); return null; }

      let best: ReturnType<typeof toPoint> | null = null;
      if (Platform.OS !== "web") {
        const known = await Location.getLastKnownPositionAsync({ maxAge: 120000, requiredAccuracy: 200 }).catch(() => null);
        if (known) { best = toPoint(known); setLast(best); }
      }
      try {
        const pos = await withTimeout(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }), FIX_TIMEOUT_MS);
        best = toPoint(pos);
        setLast(best);
      } catch (e) {
        if (!best) { setIssue(classify(e)); return null; }
      }
      return best;
    } catch (e) {
      setIssue(classify(e));
      return null;
    }
  }, [setLast]);

  useEffect(() => {
    if (!watch || permission !== "granted") return;
    let cancelled = false;
    Location.watchPositionAsync(
      { accuracy: track ? Location.Accuracy.High : Location.Accuracy.Balanced, distanceInterval: track ? 20 : 10, timeInterval: 10000 },
      (pos) => {
        setIssue(null);
        const p = toPoint(pos);
        if (track) addPoint(p); else setLast(p);
      },
    )
      .then((s) => { if (cancelled) s.remove(); else sub.current = s; })
      .catch((e) => setIssue(classify(e)));
    return () => { cancelled = true; sub.current?.remove(); sub.current = null; };
  }, [watch, track, permission, addPoint, setLast]);

  return { permission, request, issue, last };
}
