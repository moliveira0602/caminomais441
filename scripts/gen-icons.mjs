#!/usr/bin/env node
/**
 * Gera packages/data/src/icon-glyphs.ts a partir do conjunto Solar (Iconify — https://icones.js.org/collection/solar).
 * Uso: npm i --no-save @iconify-json/solar (numa pasta temporária) e
 *      node scripts/gen-icons.mjs <caminho para node_modules/@iconify-json/solar/icons.json>
 * Cada nome semântico (packages/data/src/icons.ts) aponta para um ícone Solar; guardamos as 3 variantes (linear, bold, duotone).
 * Solar © 480 Design, licença CC BY 4.0.
 */
import { readFileSync, writeFileSync } from "node:fs";
const MAP = {
  back: "arrow-left", forward: "arrow-right", chevronDown: "alt-arrow-down", chevronLeft: "alt-arrow-left", chevronRight: "alt-arrow-right", chevronUp: "alt-arrow-up",
  close: "close-circle", menu: "hamburger-menu", more: "menu-dots", add: "add-circle", remove: "minus-circle", check: "check-circle", done: "check-circle", copy: "copy",
  share: "share", shareIos: "export", addToHome: "add-square", send: "send-square", download: "download-minimalistic", downloadOffline: "cloud-download",
  external: "square-arrow-right-up", delete: "trash-bin-minimalistic", reset: "restart", search: "magnifier", play: "play", pause: "pause", demo: "play-circle", loading: "refresh",
  home: "home-2", map: "map", diary: "book-bookmark", profile: "user", notifications: "bell", layers: "layers", language: "translate", device: "smartphone", apple: "apple",
  document: "document-text", empty: "inbox", info: "info-circle", warning: "danger-triangle",
  route: "route", place: "point-on-map", pin: "map-point", locate: "gps", navigate: "cursor", offRoute: "compass", walk: "walking", finish: "flag", elevation: "mountains",
  ascent: "arrow-right-up", descent: "arrow-right-down", pace: "speedometer-middle", time: "clock-circle", schedule: "calendar-mark", planner: "calendar", offline: "wi-fi-off", journal: "pen-new-square",
  accommodation: "bed", water: "waterdrop", restaurant: "chef-hat", supermarket: "cart-large-2", shop: "bag", pharmacy: "pill", hospital: "hospital", laundry: "t-shirt", backpack: "backpack",
  bike: "bicycle", car: "car", train: "tram", heritage: "bank", church: "buildings-3", accessibility: "accessibility", camera: "camera", globe: "globe", favorite: "heart",
  community: "users-group-rounded", addContact: "user-plus", credential: "qr-code", stamp: "medal-ribbon", assistant: "bot", partner: "shop", institution: "buildings",
  emergency: "siren", call: "phone", safety: "shield-check", checkIn: "heart-pulse",
  wind: "wind", humidity: "waterdrops", uv: "sun-2", pressure: "speedometer-low", temperature: "thermometer", sunrise: "sunrise", sunset: "sunset", arrowUp: "arrow-up", clock: "clock-square", eta: "flag-checkered",
  care: "medical-kit", food: "apple", bottle: "bottle",
  weather: "cloud-sun", weatherSun: "sun", weatherCloud: "cloud", weatherDrizzle: "cloud-rain", weatherRain: "umbrella", weatherStorm: "cloud-storm", weatherSnow: "cloud-snowfall", weatherFog: "fog",
};
const j = JSON.parse(readFileSync(process.argv[2], "utf8"));
const body = (n) => {
  const i = j.icons[n];
  if (!i) return null;
  return i.body;
};
const out = {};
const missing = [];
for (const [k, s] of Object.entries(MAP)) {
  const linear = body(`${s}-linear`), bold = body(`${s}-bold`), duo = body(`${s}-bold-duotone`);
  if (!linear || !bold) { missing.push(`${k} → ${s}`); continue; }
  out[k] = [linear, bold, duo ?? bold];
}
if (missing.length) { console.error("Faltam no Solar:\n" + missing.join("\n")); process.exit(1); }
const src = `/**
 * GERADO por scripts/gen-icons.mjs — não editar à mão.
 * Ícones Solar (Iconify · https://icones.js.org/collection/solar) · © 480 Design · CC BY 4.0.
 * Cada entrada: [linear, bold (ativo), duotone (destaque)] — corpo SVG em viewBox 24×24, cor via currentColor.
 */
export const ICON_GLYPHS: Record<string, readonly [string, string, string]> = ${JSON.stringify(out, null, 1)};
`;
writeFileSync(new URL("../packages/data/src/icon-glyphs.ts", import.meta.url), src);
console.log("ok", Object.keys(out).length);
