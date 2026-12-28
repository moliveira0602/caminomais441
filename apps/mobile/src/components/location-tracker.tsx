import { useEffect } from "react";
import { useLocation } from "@/hooks/use-location";
import { usePilgrim } from "@/store/pilgrim";
import { startTracking, stopTracking } from "@/tracking/background";

/**
 * Mantém o GPS ativo enquanto a etapa está em curso, em qualquer ecrã: a posição alimenta o progresso na
 * Início e o percurso gravado. Nas apps de iOS e Android continua com o ecrã bloqueado; em pausa, não.
 */
export function LocationTracker() {
  const status = usePilgrim((s) => s.journey.status);
  const walking = status === "walking";
  const { permission } = useLocation({ watch: walking || status === "resting", track: walking });
  useEffect(() => {
    if (walking && permission === "granted") void startTracking();
    else if (!walking) void stopTracking();
  }, [walking, permission]);
  return null;
}
