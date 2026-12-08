import { useMemo } from "react";
import { route, getStage, locateOnStage, estimateMinutes, difficulty, poisAlong, type Stage } from "@camino/data";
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

  return useMemo(() => {
    const stage = getStage(journey.currentStage) ?? route.stages[0];
    let doneInStageKm = 0;
    let offRouteM: number | null = null;
    const fresh = lastLocation && Date.now() - lastLocation.at < 30 * 60 * 1000;
    if ((journey.status === "walking" || journey.status === "resting") && fresh && lastLocation) {
      const loc = locateOnStage(stage, [lastLocation.lon, lastLocation.lat]);
      offRouteM = loc.offRouteM;
      // Só conta progresso se estiver razoavelmente perto do traçado
      if (loc.offRouteM < 2000) doneInStageKm = loc.doneKm;
    }
    if (journey.status === "stage_done" || journey.status === "completed") doneInStageKm = stage.distanceKm;
    const stageCompleted = journey.completed.some((c) => c.stage === stage.number);
    const totalWalked = +(walked + (stageCompleted ? 0 : doneInStageKm)).toFixed(1);
    const remainingTotal = Math.max(0, +(route.distanceKm - totalWalked).toFixed(1));
    const stageProgressPct = stage.distanceKm ? (doneInStageKm / stage.distanceKm) * 100 : 0;
    const remainingStageKm = Math.max(0, +(stage.distanceKm - doneInStageKm).toFixed(1));
    const minutes = estimateMinutes(stage.distanceKm, stage.ascentM, profile.pace);
    const diff = difficulty(stage.distanceKm, stage.ascentM);
    const routeKmNow = stage.startKm + doneInStageKm;
    const nextWater = poisAlong(routeKmNow, stage.endKm + 0.5, { category: "water", maxOffRouteM: 250 })[0] ?? null;
    const nextLodging = poisAlong(routeKmNow, stage.endKm + 1, { category: "accommodation", maxOffRouteM: 1500 })[0] ?? null;
    let daysToStart: number | null = null;
    if (profile.startDate) {
      const d0 = new Date(profile.startDate + "T00:00:00").getTime();
      daysToStart = Math.ceil((d0 - Date.now()) / 86400000);
    }
    return {
      status: journey.status, stage, doneInStageKm, offRouteM, stageProgressPct, remainingStageKm,
      totalWalked, remainingTotal, totalPct: (totalWalked / route.distanceKm) * 100,
      minutes, difficulty: diff, nextWater, nextLodging, daysToStart, completed: journey.completed,
    };
  }, [journey, profile.pace, profile.startDate, lastLocation, walked]);
}

export type JourneyCtx = ReturnType<typeof useJourney>;
export type { Stage };
