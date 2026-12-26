/**
 * PWA: em produção cada rota é um ficheiro separado (import dinâmico). No servidor de desenvolvimento o Metro não
 * resolve esse import fora da pasta da app, por isso aí usa-se `require`.
 */
import type { PoiMeta, RouteBundle, Route } from "./index";

declare const __DEV__: boolean;

const bundle = (route: unknown, pois: unknown, services: unknown): RouteBundle => ({ route: route as Route, poisMeta: pois as PoiMeta, services: services as PoiMeta });
const get = (m: { default?: unknown }) => m.default ?? m;

export const ROUTE_LOADERS: Record<string, () => Promise<RouteBundle>> = __DEV__
  ? {
      frances: async () => bundle(require("../data/frances.json"), require("../data/pois-frances.json"), require("../data/services-frances.json")),
      norte: async () => bundle(require("../data/norte.json"), require("../data/pois-norte.json"), require("../data/services-norte.json")),
      ingles: async () => bundle(require("../data/ingles.json"), require("../data/pois-ingles.json"), require("../data/services-ingles.json")),
    }
  : {
      frances: async () => bundle(get(await import("../data/frances.json")), get(await import("../data/pois-frances.json")), get(await import("../data/services-frances.json"))),
      norte: async () => bundle(get(await import("../data/norte.json")), get(await import("../data/pois-norte.json")), get(await import("../data/services-norte.json"))),
      ingles: async () => bundle(get(await import("../data/ingles.json")), get(await import("../data/pois-ingles.json")), get(await import("../data/services-ingles.json"))),
    };
