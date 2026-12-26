/**
 * Carregadores das rotas além da Central (carregadas a pedido).
 * Versão por omissão (site Next/webpack): import dinâmico → ficheiro separado, sem pesar na página inicial.
 * A app usa route-loaders.native.ts (iOS/Android) e route-loaders.web.ts (PWA).
 */
import type { PoiMeta, RouteBundle, Route } from "./index";

const bundle = async (route: Promise<{ default: unknown }>, pois: Promise<{ default: unknown }>, services: Promise<{ default: unknown }>): Promise<RouteBundle> => ({
  route: (await route).default as unknown as Route,
  poisMeta: (await pois).default as unknown as PoiMeta,
  services: (await services).default as unknown as PoiMeta,
});

export const ROUTE_LOADERS: Record<string, () => Promise<RouteBundle>> = {
  frances: () => bundle(import("../data/frances.json"), import("../data/pois-frances.json"), import("../data/services-frances.json")),
  norte: () => bundle(import("../data/norte.json"), import("../data/pois-norte.json"), import("../data/services-norte.json")),
  ingles: () => bundle(import("../data/ingles.json"), import("../data/pois-ingles.json"), import("../data/services-ingles.json")),
};
