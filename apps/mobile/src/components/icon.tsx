/**
 * Biblioteca de ícones da app — Solar (Iconify · icones.js.org/collection/solar), desenhada em SVG via react-native-svg.
 * Os glifos vêm de @camino/data/icon-glyphs (gerado por scripts/gen-icons.mjs) — sem rede, sem dependências extra.
 * Use sempre o nome semântico: <Icons.water size={18} color={…} /> ou <Icon name="water" size="md" />.
 * weight: "fill" = ativo (sólido), "duotone" = destaque; os restantes são traço (linear) com espessura ótica pelo tamanho.
 */
import { memo } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { SvgXml } from "react-native-svg";
import { ICON_GLYPHS } from "@camino/data/icon-glyphs";
import { ICON_SIZE, iconWeight, type IconName, type IconSize, type IconWeight } from "@camino/data/icons";

export { ICON_SIZE };
export type { IconName, IconSize, IconWeight };

export type IconProps = { size?: number | string; color?: string; weight?: IconWeight; style?: StyleProp<ViewStyle>; accessibilityLabel?: string };
type Glyph = (props: IconProps) => React.JSX.Element;

const STROKE: Record<string, number> = { thin: 1, light: 1.25, regular: 1.5, bold: 1.9 };

function make(name: IconName): Glyph {
  const [linear, solid, duo] = ICON_GLYPHS[name];
  const Component = memo(function CaminoIcon({ size = ICON_SIZE.lg, color = "#000", weight, style, accessibilityLabel }: IconProps) {
    const px = typeof size === "number" ? size : Number(size);
    const w = weight ?? iconWeight(px);
    const raw = w === "fill" ? solid : w === "duotone" ? duo : linear.replace(/stroke-width="[\d.]+"/g, `stroke-width="${STROKE[w] ?? 1.5}"`);
    const xml = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${raw.replace(/currentColor/g, color)}</svg>`;
    return <SvgXml xml={xml} width={px} height={px} style={style} accessibilityLabel={accessibilityLabel} />;
  });
  return Component as Glyph;
}

export const Icons = {
  back: make("back"),
  forward: make("forward"),
  chevronDown: make("chevronDown"),
  chevronLeft: make("chevronLeft"),
  chevronRight: make("chevronRight"),
  chevronUp: make("chevronUp"),
  close: make("close"),
  menu: make("menu"),
  more: make("more"),
  add: make("add"),
  remove: make("remove"),
  check: make("check"),
  done: make("done"),
  copy: make("copy"),
  share: make("share"),
  shareIos: make("shareIos"),
  addToHome: make("addToHome"),
  send: make("send"),
  download: make("download"),
  downloadOffline: make("downloadOffline"),
  external: make("external"),
  delete: make("delete"),
  reset: make("reset"),
  search: make("search"),
  play: make("play"),
  pause: make("pause"),
  demo: make("demo"),
  loading: make("loading"),
  home: make("home"),
  map: make("map"),
  diary: make("diary"),
  profile: make("profile"),
  notifications: make("notifications"),
  layers: make("layers"),
  language: make("language"),
  device: make("device"),
  apple: make("apple"),
  document: make("document"),
  empty: make("empty"),
  info: make("info"),
  warning: make("warning"),
  route: make("route"),
  place: make("place"),
  pin: make("pin"),
  locate: make("locate"),
  navigate: make("navigate"),
  offRoute: make("offRoute"),
  walk: make("walk"),
  finish: make("finish"),
  elevation: make("elevation"),
  ascent: make("ascent"),
  descent: make("descent"),
  pace: make("pace"),
  time: make("time"),
  schedule: make("schedule"),
  planner: make("planner"),
  offline: make("offline"),
  journal: make("journal"),
  accommodation: make("accommodation"),
  water: make("water"),
  restaurant: make("restaurant"),
  supermarket: make("supermarket"),
  shop: make("shop"),
  pharmacy: make("pharmacy"),
  hospital: make("hospital"),
  laundry: make("laundry"),
  backpack: make("backpack"),
  bike: make("bike"),
  car: make("car"),
  train: make("train"),
  heritage: make("heritage"),
  church: make("church"),
  accessibility: make("accessibility"),
  camera: make("camera"),
  globe: make("globe"),
  favorite: make("favorite"),
  community: make("community"),
  addContact: make("addContact"),
  credential: make("credential"),
  stamp: make("stamp"),
  assistant: make("assistant"),
  partner: make("partner"),
  institution: make("institution"),
  emergency: make("emergency"),
  call: make("call"),
  safety: make("safety"),
  checkIn: make("checkIn"),
  wind: make("wind"),
  humidity: make("humidity"),
  uv: make("uv"),
  pressure: make("pressure"),
  temperature: make("temperature"),
  sunrise: make("sunrise"),
  sunset: make("sunset"),
  arrowUp: make("arrowUp"),
  clock: make("clock"),
  eta: make("eta"),
  care: make("care"),
  food: make("food"),
  bottle: make("bottle"),
  weather: make("weather"),
  weatherSun: make("weatherSun"),
  weatherCloud: make("weatherCloud"),
  weatherDrizzle: make("weatherDrizzle"),
  weatherRain: make("weatherRain"),
  weatherStorm: make("weatherStorm"),
  weatherSnow: make("weatherSnow"),
  weatherFog: make("weatherFog"),
} satisfies Record<IconName, Glyph>;

export function Icon({ name, size = "lg", ...rest }: Omit<IconProps, "size"> & { name: IconName; size?: IconSize | number }) {
  const Glyph = Icons[name];
  return <Glyph size={typeof size === "number" ? size : ICON_SIZE[size]} {...rest} />;
}
