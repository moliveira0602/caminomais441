/**
 * Movimento de cada ícone do tempo. Tudo em ciclos curtos e suaves (nunca distraem):
 * os valores são amplitudes para um ícone de 22 px e escalam com o tamanho real.
 * `restart` = o ciclo recomeça (rotação contínua); caso contrário vai e volta.
 */
export type LiveKind = "wind" | "rain" | "snow" | "cloud" | "fog" | "sun" | "uv" | "humidity" | "pressure" | "sunrise" | "sunset" | "storm";
export type LiveSpec = { ms: number; x?: [number, number]; y?: [number, number]; rotate?: [number, number]; scale?: [number, number]; opacity?: [number, number]; restart?: boolean; linear?: boolean };

export const LIVE: Record<LiveKind, LiveSpec> = {
  wind:     { ms: 1100, x: [-3.5, 3.5], rotate: [-7, 7] },
  rain:     { ms: 650, y: [-2.5, 4], opacity: [1, 0.45] },
  snow:     { ms: 1500, y: [-2, 3.5], x: [-2, 2], rotate: [-10, 10] },
  cloud:    { ms: 2600, x: [-3.5, 3.5] },
  fog:      { ms: 2400, x: [-3, 3], opacity: [0.65, 1] },
  sun:      { ms: 16000, rotate: [0, 360], restart: true, linear: true },
  uv:       { ms: 1500, scale: [0.92, 1.16], rotate: [-10, 10] },
  humidity: { ms: 1200, y: [-1.5, 2.5], scale: [1, 1.1] },
  pressure: { ms: 1800, rotate: [-12, 12] },
  sunrise:  { ms: 2200, y: [3.5, -3.5] },
  sunset:   { ms: 2200, y: [-3.5, 3.5] },
  storm:    { ms: 420, x: [-1.5, 1.5], opacity: [1, 0.6] },
};
