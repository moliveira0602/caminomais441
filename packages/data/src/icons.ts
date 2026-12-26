/**
 * Biblioteca de ícones Camino+ — Solar (Iconify · icones.js.org/collection/solar). Os valores abaixo são os nomes Phosphor de origem, mantidos só como histórico;
 * o desenho real vem de icon-glyphs.ts, gerado por scripts/gen-icons.mjs.
 *
 * Regras:
 *  - Os ecrãs usam sempre o NOME SEMÂNTICO (ex.: "water"), nunca o nome Phosphor — assim o mesmo conceito
 *    tem o mesmo desenho em todo o ecossistema e trocar um ícone é uma alteração numa só linha.
 *  - Um conceito = um ícone. Não há sinónimos (ex.: alojamento é sempre Bed, comunidade é sempre UsersThree).
 *  - Tamanhos só da escala ICON_SIZE; o peso segue iconWeight() — mais forte em tamanhos pequenos para manter
 *    o mesmo peso ótico. "fill" para estados ativos (separador atual, favorito) e "duotone" para ícones de destaque.
 *  - Cada app implementa o subconjunto que usa em components/icon.tsx; `npm run check:icons` (em apps/mobile ou apps/web) confirma
 *    que cada nome aponta para o componente Phosphor indicado aqui.
 */
export const ICON_REGISTRY = {
  // Navegação e ações
  back: "ArrowLeft",
  forward: "ArrowRight",
  chevronDown: "CaretDown",
  chevronLeft: "CaretLeft",
  chevronRight: "CaretRight",
  chevronUp: "CaretUp",
  close: "X",
  menu: "List",
  more: "DotsThreeVertical",
  add: "Plus",
  remove: "Minus",
  check: "Check",
  done: "CheckCircle",
  copy: "Copy",
  share: "ShareNetwork",
  shareIos: "Export", // replica o botão «Partilhar» do Safari nas instruções de instalação
  addToHome: "PlusSquare",
  send: "PaperPlaneRight",
  download: "DownloadSimple",
  downloadOffline: "CloudArrowDown",
  external: "ArrowSquareOut",
  delete: "Trash",
  reset: "ArrowCounterClockwise",
  search: "MagnifyingGlass",
  play: "Play",
  pause: "Pause",
  demo: "PlayCircle",
  loading: "CircleNotch",

  // Estrutura da app
  home: "House",
  map: "MapTrifold",
  diary: "BookOpenText",
  profile: "User",
  notifications: "Bell",
  layers: "Stack",
  language: "Translate",
  device: "DeviceMobile",
  apple: "AppleLogo",
  document: "FileText",
  empty: "Tray",
  info: "Info",
  warning: "Warning",

  // Caminho e navegação
  route: "Path",
  place: "MapPinArea",
  pin: "MapPin",
  locate: "Crosshair",
  navigate: "NavigationArrow",
  offRoute: "Compass",
  walk: "Footprints",
  finish: "FlagCheckered",
  elevation: "Mountains",
  ascent: "ArrowUpRight",
  descent: "ArrowDownRight",
  pace: "Gauge",
  time: "Clock",
  schedule: "CalendarCheck",
  planner: "CalendarDots",
  offline: "WifiSlash",
  journal: "NotePencil",

  // Serviços (categorias de POI)
  accommodation: "Bed",
  water: "Drop",
  restaurant: "ForkKnife",
  supermarket: "Basket",
  shop: "ShoppingBag",
  pharmacy: "Pill",
  hospital: "Hospital",
  laundry: "TShirt",
  backpack: "Backpack",
  bike: "Bicycle",
  car: "Car",
  train: "Train",
  heritage: "Bank",
  church: "Church",
  accessibility: "Wheelchair",
  camera: "Camera",
  globe: "Globe",
  favorite: "Heart",

  // Peregrino
  community: "UsersThree",
  addContact: "UserPlus",
  credential: "QrCode",
  stamp: "Stamp",
  assistant: "Robot",
  partner: "Storefront",
  institution: "Buildings",

  // Segurança
  emergency: "Siren",
  call: "Phone",
  safety: "ShieldCheck",
  checkIn: "Heartbeat",

  // Meteorologia
  // Condições (tempo, hora, chegada)
  wind: "wind",
  humidity: "waterdrops",
  uv: "Sun",
  pressure: "Gauge",
  temperature: "thermometer",
  sunrise: "sunrise",
  sunset: "sunset",
  arrowUp: "ArrowUp",
  clock: "ClockCountdown",
  eta: "FlagCheckered",
  care: "FirstAidKit",
  food: "Orange",
  bottle: "Drop",
  weather: "CloudSun",
  weatherSun: "Sun",
  weatherCloud: "Cloud",
  weatherDrizzle: "CloudRain",
  weatherRain: "Umbrella",
  weatherStorm: "CloudLightning",
  weatherSnow: "CloudSnow",
  weatherFog: "CloudFog",
} as const;

export type IconName = keyof typeof ICON_REGISTRY;

/** Escala única de tamanhos (px). */
export const ICON_SIZE = { xs: 14, sm: 16, md: 18, lg: 20, xl: 24, "2xl": 28, "3xl": 32, "4xl": 40 } as const;
export type IconSize = keyof typeof ICON_SIZE;

export type IconWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";

/** Peso por tamanho: bold até 20 px (legível ao sol), regular em 22–28 px, light a partir de 32 px. */
export function iconWeight(size: number): IconWeight {
  return size >= 32 ? "light" : size >= 22 ? "regular" : "bold";
}
