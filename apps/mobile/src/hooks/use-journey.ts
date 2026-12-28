import { useMemo } from "react";
import type { Stage } from "@camino/data";
import { deriveJourney } from "@/utils/journey";
import { useNow } from "@/hooks/use-now";
import { usePilgrim, walkedKm } from "@/store/pilgrim";

/**
 * Contexto derivado da jornada: etapa atual, progresso (GPS quando disponível e recente),
 * distâncias restantes. Nunca inventa progresso: sem GPS, o progresso da etapa é 0 até concluir.
 */
export function useJourney() {
  const journey = usePilgrim((s) => s.journey);
  const profile = usePilgrim((s) => s.profile);
  const lastLocation = usePilgrim((s) => s.lastLocation);
  const walked = usePilgrim(walkedKm);
  const now = useNow(60000);

  return useMemo(() => deriveJourney(journey, profile, lastLocation, walked, now), [journey, profile, lastLocation, walked, now]);
}

export type JourneyCtx = ReturnType<typeof useJourney>;
export type { Stage };
