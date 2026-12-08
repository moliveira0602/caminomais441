/**
 * Biblioteca de ícones do site (Phosphor) — mesmo registo semântico da app (@camino/data/icons).
 * Use: import * as Icons from "@/components/brand/icons"; <Icons.water className="size-5" aria-hidden />
 * Variante SSR do Phosphor: funciona em Server e Client Components. Exportações nomeadas e puras —
 * o bundler inclui apenas os ícones usados. Peso por omissão "bold" (≈ traço de 2 px a 20 px);
 * use weight="light"/"duotone" em ícones grandes e "fill" para estados ativos.
 */
import type { Icon as PhosphorIcon, IconProps } from "@phosphor-icons/react";
import {
  AppleLogoIcon,
  ArrowCounterClockwiseIcon,
  ArrowDownRightIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowSquareOutIcon,
  ArrowUpRightIcon,
  BackpackIcon,
  BankIcon,
  BasketIcon,
  BedIcon,
  BellIcon,
  BicycleIcon,
  BookOpenTextIcon,
  BuildingsIcon,
  CalendarCheckIcon,
  CalendarDotsIcon,
  CameraIcon,
  CarIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpIcon,
  CheckIcon,
  CheckCircleIcon,
  ChurchIcon,
  CircleNotchIcon,
  ClockIcon,
  CloudIcon,
  CloudArrowDownIcon,
  CloudFogIcon,
  CloudLightningIcon,
  CloudRainIcon,
  CloudSnowIcon,
  CloudSunIcon,
  CompassIcon,
  CopyIcon,
  CrosshairIcon,
  DeviceMobileIcon,
  DotsThreeVerticalIcon,
  DownloadSimpleIcon,
  DropIcon,
  ExportIcon,
  FileTextIcon,
  FlagCheckeredIcon,
  FootprintsIcon,
  ForkKnifeIcon,
  GaugeIcon,
  GlobeIcon,
  HeartIcon,
  HeartbeatIcon,
  HospitalIcon,
  HouseIcon,
  InfoIcon,
  ListIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  MapPinAreaIcon,
  MapTrifoldIcon,
  MinusIcon,
  MountainsIcon,
  NavigationArrowIcon,
  NotePencilIcon,
  PaperPlaneRightIcon,
  PathIcon,
  PauseIcon,
  PhoneIcon,
  PillIcon,
  PlayIcon,
  PlayCircleIcon,
  PlusIcon,
  PlusSquareIcon,
  QrCodeIcon,
  RobotIcon,
  ShareNetworkIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  SirenIcon,
  StackIcon,
  StampIcon,
  StorefrontIcon,
  SunIcon,
  TShirtIcon,
  TrainIcon,
  TranslateIcon,
  TrashIcon,
  TrayIcon,
  UmbrellaIcon,
  UserIcon,
  UserPlusIcon,
  UsersThreeIcon,
  WarningIcon,
  WheelchairIcon,
  WifiSlashIcon,
  XIcon,
} from "@phosphor-icons/react/ssr";

export { ICON_SIZE, type IconName, type IconSize, type IconWeight } from "@camino/data/icons";
export type { IconProps };

function withDefaults(Glyph: PhosphorIcon) {
  function CaminoIcon({ weight = "bold", ...rest }: IconProps) {
    return <Glyph weight={weight} {...rest} />;
  }
  return CaminoIcon;
}

export const back = /*#__PURE__*/ withDefaults(ArrowLeftIcon);
export const forward = /*#__PURE__*/ withDefaults(ArrowRightIcon);
export const chevronDown = /*#__PURE__*/ withDefaults(CaretDownIcon);
export const chevronLeft = /*#__PURE__*/ withDefaults(CaretLeftIcon);
export const chevronRight = /*#__PURE__*/ withDefaults(CaretRightIcon);
export const chevronUp = /*#__PURE__*/ withDefaults(CaretUpIcon);
export const close = /*#__PURE__*/ withDefaults(XIcon);
export const menu = /*#__PURE__*/ withDefaults(ListIcon);
export const more = /*#__PURE__*/ withDefaults(DotsThreeVerticalIcon);
export const add = /*#__PURE__*/ withDefaults(PlusIcon);
export const remove = /*#__PURE__*/ withDefaults(MinusIcon);
export const check = /*#__PURE__*/ withDefaults(CheckIcon);
export const done = /*#__PURE__*/ withDefaults(CheckCircleIcon);
export const copy = /*#__PURE__*/ withDefaults(CopyIcon);
export const share = /*#__PURE__*/ withDefaults(ShareNetworkIcon);
export const shareIos = /*#__PURE__*/ withDefaults(ExportIcon);
export const addToHome = /*#__PURE__*/ withDefaults(PlusSquareIcon);
export const send = /*#__PURE__*/ withDefaults(PaperPlaneRightIcon);
export const download = /*#__PURE__*/ withDefaults(DownloadSimpleIcon);
export const downloadOffline = /*#__PURE__*/ withDefaults(CloudArrowDownIcon);
export const external = /*#__PURE__*/ withDefaults(ArrowSquareOutIcon);
export const reset = /*#__PURE__*/ withDefaults(ArrowCounterClockwiseIcon);
export const search = /*#__PURE__*/ withDefaults(MagnifyingGlassIcon);
export const play = /*#__PURE__*/ withDefaults(PlayIcon);
export const pause = /*#__PURE__*/ withDefaults(PauseIcon);
export const demo = /*#__PURE__*/ withDefaults(PlayCircleIcon);
export const loading = /*#__PURE__*/ withDefaults(CircleNotchIcon);
export const home = /*#__PURE__*/ withDefaults(HouseIcon);
export const map = /*#__PURE__*/ withDefaults(MapTrifoldIcon);
export const diary = /*#__PURE__*/ withDefaults(BookOpenTextIcon);
export const profile = /*#__PURE__*/ withDefaults(UserIcon);
export const notifications = /*#__PURE__*/ withDefaults(BellIcon);
export const layers = /*#__PURE__*/ withDefaults(StackIcon);
export const language = /*#__PURE__*/ withDefaults(TranslateIcon);
export const device = /*#__PURE__*/ withDefaults(DeviceMobileIcon);
export const apple = /*#__PURE__*/ withDefaults(AppleLogoIcon);
export const document = /*#__PURE__*/ withDefaults(FileTextIcon);
export const empty = /*#__PURE__*/ withDefaults(TrayIcon);
export const info = /*#__PURE__*/ withDefaults(InfoIcon);
export const warning = /*#__PURE__*/ withDefaults(WarningIcon);
export const route = /*#__PURE__*/ withDefaults(PathIcon);
export const place = /*#__PURE__*/ withDefaults(MapPinAreaIcon);
export const pin = /*#__PURE__*/ withDefaults(MapPinIcon);
export const locate = /*#__PURE__*/ withDefaults(CrosshairIcon);
export const navigate = /*#__PURE__*/ withDefaults(NavigationArrowIcon);
export const offRoute = /*#__PURE__*/ withDefaults(CompassIcon);
export const walk = /*#__PURE__*/ withDefaults(FootprintsIcon);
export const finish = /*#__PURE__*/ withDefaults(FlagCheckeredIcon);
export const elevation = /*#__PURE__*/ withDefaults(MountainsIcon);
export const ascent = /*#__PURE__*/ withDefaults(ArrowUpRightIcon);
export const descent = /*#__PURE__*/ withDefaults(ArrowDownRightIcon);
export const pace = /*#__PURE__*/ withDefaults(GaugeIcon);
export const time = /*#__PURE__*/ withDefaults(ClockIcon);
export const schedule = /*#__PURE__*/ withDefaults(CalendarCheckIcon);
export const planner = /*#__PURE__*/ withDefaults(CalendarDotsIcon);
export const offline = /*#__PURE__*/ withDefaults(WifiSlashIcon);
export const journal = /*#__PURE__*/ withDefaults(NotePencilIcon);
export const accommodation = /*#__PURE__*/ withDefaults(BedIcon);
export const water = /*#__PURE__*/ withDefaults(DropIcon);
export const restaurant = /*#__PURE__*/ withDefaults(ForkKnifeIcon);
export const supermarket = /*#__PURE__*/ withDefaults(BasketIcon);
export const shop = /*#__PURE__*/ withDefaults(ShoppingBagIcon);
export const pharmacy = /*#__PURE__*/ withDefaults(PillIcon);
export const hospital = /*#__PURE__*/ withDefaults(HospitalIcon);
export const laundry = /*#__PURE__*/ withDefaults(TShirtIcon);
export const backpack = /*#__PURE__*/ withDefaults(BackpackIcon);
export const bike = /*#__PURE__*/ withDefaults(BicycleIcon);
export const car = /*#__PURE__*/ withDefaults(CarIcon);
export const train = /*#__PURE__*/ withDefaults(TrainIcon);
export const heritage = /*#__PURE__*/ withDefaults(BankIcon);
export const church = /*#__PURE__*/ withDefaults(ChurchIcon);
export const accessibility = /*#__PURE__*/ withDefaults(WheelchairIcon);
export const camera = /*#__PURE__*/ withDefaults(CameraIcon);
export const globe = /*#__PURE__*/ withDefaults(GlobeIcon);
export const favorite = /*#__PURE__*/ withDefaults(HeartIcon);
export const community = /*#__PURE__*/ withDefaults(UsersThreeIcon);
export const addContact = /*#__PURE__*/ withDefaults(UserPlusIcon);
export const credential = /*#__PURE__*/ withDefaults(QrCodeIcon);
export const stamp = /*#__PURE__*/ withDefaults(StampIcon);
export const assistant = /*#__PURE__*/ withDefaults(RobotIcon);
export const partner = /*#__PURE__*/ withDefaults(StorefrontIcon);
export const institution = /*#__PURE__*/ withDefaults(BuildingsIcon);
export const emergency = /*#__PURE__*/ withDefaults(SirenIcon);
export const call = /*#__PURE__*/ withDefaults(PhoneIcon);
export const safety = /*#__PURE__*/ withDefaults(ShieldCheckIcon);
export const checkIn = /*#__PURE__*/ withDefaults(HeartbeatIcon);
export const weather = /*#__PURE__*/ withDefaults(CloudSunIcon);
export const weatherSun = /*#__PURE__*/ withDefaults(SunIcon);
export const weatherCloud = /*#__PURE__*/ withDefaults(CloudIcon);
export const weatherDrizzle = /*#__PURE__*/ withDefaults(CloudRainIcon);
export const weatherRain = /*#__PURE__*/ withDefaults(UmbrellaIcon);
export const weatherStorm = /*#__PURE__*/ withDefaults(CloudLightningIcon);
export const weatherSnow = /*#__PURE__*/ withDefaults(CloudSnowIcon);
export const weatherFog = /*#__PURE__*/ withDefaults(CloudFogIcon);
const deleteIcon = /*#__PURE__*/ withDefaults(TrashIcon);
export { deleteIcon as delete };
