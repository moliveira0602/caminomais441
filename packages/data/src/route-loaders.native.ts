/**
 * iOS/Android: o Metro resolve mal `import()` de ficheiros fora da pasta da app (monorepo) — usa-se `require`,
 * que o Metro só executa quando é chamado (os dados não pesam no arranque).
 */
import type { PoiMeta, RouteBundle, Route } from "./index";

const bundle = (route: unknown, pois: unknown, services: unknown): RouteBundle => ({ route: route as Route, poisMeta: pois as PoiMeta, services: services as PoiMeta });

export const ROUTE_LOADERS: Record<string, () => Promise<RouteBundle>> = {
  frances: async () => bundle(require("../data/frances.json"), require("../data/pois-frances.json"), require("../data/services-frances.json")),
  norte: async () => bundle(require("../data/norte.json"), require("../data/pois-norte.json"), require("../data/services-norte.json")),
  ingles: async () => bundle(require("../data/ingles.json"), require("../data/pois-ingles.json"), require("../data/services-ingles.json")),
};
