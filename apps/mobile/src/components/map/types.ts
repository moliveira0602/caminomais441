import type { LngLat, Poi, Stage, Town } from "@camino/data";

export type MapStage = Pick<Stage, "number" | "geometry">;
export type MapPoi = Pick<Poi, "id" | "category" | "name" | "lon" | "lat">;

export type CaminoMapProps = {
  stages: MapStage[];
  towns: Pick<Town, "id" | "name" | "point">[];
  currentStage: number;
  completed: number[];
  track: LngLat[];
  pois: MapPoi[];
  user: { lon: number; lat: number } | null;
  /** espaço inferior ocupado pelo bottom sheet, para enquadrar a etapa */
  bottomPadding?: number;
  /** muda o valor para reenquadrar a etapa */
  fitKey?: number;
  onPoi?: (id: string) => void;
  onTown?: (id: string) => void;
  onReady?: () => void;
  onError?: (message: string) => void;
};
