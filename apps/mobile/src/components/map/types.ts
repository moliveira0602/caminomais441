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
  user: { lon: number; lat: number; accuracy?: number | null } | null;
  /** espaço inferior ocupado pelo bottom sheet, para enquadrar a etapa */
  bottomPadding?: number;
  /** muda o valor para reenquadrar a etapa */
  fitKey?: number;
  /** rota a pé até a um destino (navegação dentro da app); null = só o traçado do Caminho */
  directions?: { line: LngLat[]; dest: { lon: number; lat: number; color?: string } } | null;
  /** muda o valor para reenquadrar a rota inteira */
  directionsFitKey?: number;
  /** muda o valor para centrar uma vez na posição do utilizador */
  locateKey?: number;
  /** o mapa acompanha a posição enquanto o utilizador caminha */
  follow?: boolean;
  /** o utilizador arrastou o mapa à mão (deixa de seguir) */
  onUserPan?: () => void;
  onPoi?: (id: string) => void;
  onTown?: (id: string) => void;
  onReady?: () => void;
  onError?: (message: string) => void;
};
