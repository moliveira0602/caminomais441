/**
 * Biblioteca de ícones do site — Solar (Iconify · icones.js.org/collection/solar), mesmo registo semântico da app (@camino/data/icons).
 * Use: import * as Icons from "@/components/brand/icons"; <Icons.water className="size-5" aria-hidden />
 * SVG inline gerado a partir de @camino/data/icon-glyphs: funciona em Server e Client Components, sem JavaScript no cliente.
 * Peso por omissão "bold" (traço mais forte); "light"/"regular" em ícones grandes, "duotone" para destaque e "fill" para estados ativos.
 */
import type { SVGProps } from "react";
import { ICON_GLYPHS } from "@camino/data/icon-glyphs";

export { ICON_SIZE, type IconName, type IconSize, type IconWeight } from "@camino/data/icons";
import type { IconWeight } from "@camino/data/icons";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "weight"> & { weight?: IconWeight; size?: number | string };

const STROKE: Record<string, number> = { thin: 1, light: 1.25, regular: 1.5, bold: 1.9 };

function make(name: string) {
  const [linear, solid, duo] = ICON_GLYPHS[name];
  function CaminoIcon({ weight = "bold", size, ...rest }: IconProps) {
    const html = weight === "fill" ? solid : weight === "duotone" ? duo : linear.replace(/stroke-width="[\d.]+"/g, `stroke-width="${STROKE[weight] ?? 1.5}"`);
    return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size ?? "1em"} height={size ?? "1em"} fill="none" {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return CaminoIcon;
}

export const back = /*#__PURE__*/ make("back");
export const forward = /*#__PURE__*/ make("forward");
export const chevronDown = /*#__PURE__*/ make("chevronDown");
export const chevronLeft = /*#__PURE__*/ make("chevronLeft");
export const chevronRight = /*#__PURE__*/ make("chevronRight");
export const chevronUp = /*#__PURE__*/ make("chevronUp");
export const close = /*#__PURE__*/ make("close");
export const menu = /*#__PURE__*/ make("menu");
export const more = /*#__PURE__*/ make("more");
export const add = /*#__PURE__*/ make("add");
export const remove = /*#__PURE__*/ make("remove");
export const check = /*#__PURE__*/ make("check");
export const done = /*#__PURE__*/ make("done");
export const copy = /*#__PURE__*/ make("copy");
export const share = /*#__PURE__*/ make("share");
export const shareIos = /*#__PURE__*/ make("shareIos");
export const addToHome = /*#__PURE__*/ make("addToHome");
export const send = /*#__PURE__*/ make("send");
export const download = /*#__PURE__*/ make("download");
export const downloadOffline = /*#__PURE__*/ make("downloadOffline");
export const external = /*#__PURE__*/ make("external");
export const reset = /*#__PURE__*/ make("reset");
export const search = /*#__PURE__*/ make("search");
export const play = /*#__PURE__*/ make("play");
export const pause = /*#__PURE__*/ make("pause");
export const demo = /*#__PURE__*/ make("demo");
export const loading = /*#__PURE__*/ make("loading");
export const home = /*#__PURE__*/ make("home");
export const map = /*#__PURE__*/ make("map");
export const diary = /*#__PURE__*/ make("diary");
export const profile = /*#__PURE__*/ make("profile");
export const notifications = /*#__PURE__*/ make("notifications");
export const layers = /*#__PURE__*/ make("layers");
export const language = /*#__PURE__*/ make("language");
export const device = /*#__PURE__*/ make("device");
export const apple = /*#__PURE__*/ make("apple");
export const document = /*#__PURE__*/ make("document");
export const empty = /*#__PURE__*/ make("empty");
export const info = /*#__PURE__*/ make("info");
export const warning = /*#__PURE__*/ make("warning");
export const route = /*#__PURE__*/ make("route");
export const place = /*#__PURE__*/ make("place");
export const pin = /*#__PURE__*/ make("pin");
export const locate = /*#__PURE__*/ make("locate");
export const navigate = /*#__PURE__*/ make("navigate");
export const offRoute = /*#__PURE__*/ make("offRoute");
export const walk = /*#__PURE__*/ make("walk");
export const finish = /*#__PURE__*/ make("finish");
export const elevation = /*#__PURE__*/ make("elevation");
export const ascent = /*#__PURE__*/ make("ascent");
export const descent = /*#__PURE__*/ make("descent");
export const pace = /*#__PURE__*/ make("pace");
export const time = /*#__PURE__*/ make("time");
export const schedule = /*#__PURE__*/ make("schedule");
export const planner = /*#__PURE__*/ make("planner");
export const offline = /*#__PURE__*/ make("offline");
export const journal = /*#__PURE__*/ make("journal");
export const accommodation = /*#__PURE__*/ make("accommodation");
export const water = /*#__PURE__*/ make("water");
export const restaurant = /*#__PURE__*/ make("restaurant");
export const supermarket = /*#__PURE__*/ make("supermarket");
export const shop = /*#__PURE__*/ make("shop");
export const pharmacy = /*#__PURE__*/ make("pharmacy");
export const hospital = /*#__PURE__*/ make("hospital");
export const laundry = /*#__PURE__*/ make("laundry");
export const backpack = /*#__PURE__*/ make("backpack");
export const bike = /*#__PURE__*/ make("bike");
export const car = /*#__PURE__*/ make("car");
export const train = /*#__PURE__*/ make("train");
export const heritage = /*#__PURE__*/ make("heritage");
export const church = /*#__PURE__*/ make("church");
export const accessibility = /*#__PURE__*/ make("accessibility");
export const camera = /*#__PURE__*/ make("camera");
export const globe = /*#__PURE__*/ make("globe");
export const favorite = /*#__PURE__*/ make("favorite");
export const community = /*#__PURE__*/ make("community");
export const addContact = /*#__PURE__*/ make("addContact");
export const credential = /*#__PURE__*/ make("credential");
export const stamp = /*#__PURE__*/ make("stamp");
export const assistant = /*#__PURE__*/ make("assistant");
export const partner = /*#__PURE__*/ make("partner");
export const institution = /*#__PURE__*/ make("institution");
export const emergency = /*#__PURE__*/ make("emergency");
export const call = /*#__PURE__*/ make("call");
export const safety = /*#__PURE__*/ make("safety");
export const checkIn = /*#__PURE__*/ make("checkIn");
export const wind = /*#__PURE__*/ make("wind");
export const humidity = /*#__PURE__*/ make("humidity");
export const uv = /*#__PURE__*/ make("uv");
export const pressure = /*#__PURE__*/ make("pressure");
export const temperature = /*#__PURE__*/ make("temperature");
export const sunrise = /*#__PURE__*/ make("sunrise");
export const sunset = /*#__PURE__*/ make("sunset");
export const arrowUp = /*#__PURE__*/ make("arrowUp");
export const clock = /*#__PURE__*/ make("clock");
export const eta = /*#__PURE__*/ make("eta");
export const care = /*#__PURE__*/ make("care");
export const food = /*#__PURE__*/ make("food");
export const bottle = /*#__PURE__*/ make("bottle");
export const weather = /*#__PURE__*/ make("weather");
export const weatherSun = /*#__PURE__*/ make("weatherSun");
export const weatherCloud = /*#__PURE__*/ make("weatherCloud");
export const weatherDrizzle = /*#__PURE__*/ make("weatherDrizzle");
export const weatherRain = /*#__PURE__*/ make("weatherRain");
export const weatherStorm = /*#__PURE__*/ make("weatherStorm");
export const weatherSnow = /*#__PURE__*/ make("weatherSnow");
export const weatherFog = /*#__PURE__*/ make("weatherFog");
const deleteIcon = /*#__PURE__*/ make("delete");
export { deleteIcon as delete };
