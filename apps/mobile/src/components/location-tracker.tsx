import { useLocation } from "@/hooks/use-location";
import { usePilgrim } from "@/store/pilgrim";

/**
 * Mantém o GPS ativo enquanto a etapa está em curso, em qualquer ecrã (não só no mapa):
 * a posição alimenta o progresso na Início e o percurso gravado. Só em primeiro plano.
 */
export function LocationTracker() {
  const status = usePilgrim((s) => s.journey.status);
  const walking = status === "walking";
  useLocation({ watch: walking || status === "resting", track: walking });
  return null;
}
