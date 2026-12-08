/**
 * Biblioteca de ícones da app (Phosphor) — implementação nativa do registo partilhado em @camino/data/icons.
 * Use sempre o nome semântico: <Icons.water size={18} color={…} /> ou <Icon name="water" size="md" />.
 * O peso ajusta-se ao tamanho (iconWeight); weight explícito prevalece ("fill" = ativo, "duotone" = destaque).
 * Importação ícone a ícone: o Metro não elimina código morto, por isso nunca importe do índice do pacote.
 */
import type { Icon as PhosphorIcon, IconProps } from "phosphor-react-native";
import { AppleLogoIcon } from "phosphor-react-native/src/icons/AppleLogo";
import { ArrowCounterClockwiseIcon } from "phosphor-react-native/src/icons/ArrowCounterClockwise";
import { ArrowDownRightIcon } from "phosphor-react-native/src/icons/ArrowDownRight";
import { ArrowLeftIcon } from "phosphor-react-native/src/icons/ArrowLeft";
import { ArrowRightIcon } from "phosphor-react-native/src/icons/ArrowRight";
import { ArrowSquareOutIcon } from "phosphor-react-native/src/icons/ArrowSquareOut";
import { ArrowUpRightIcon } from "phosphor-react-native/src/icons/ArrowUpRight";
import { BackpackIcon } from "phosphor-react-native/src/icons/Backpack";
import { BankIcon } from "phosphor-react-native/src/icons/Bank";
import { BasketIcon } from "phosphor-react-native/src/icons/Basket";
import { BedIcon } from "phosphor-react-native/src/icons/Bed";
import { BellIcon } from "phosphor-react-native/src/icons/Bell";
import { BicycleIcon } from "phosphor-react-native/src/icons/Bicycle";
import { BookOpenTextIcon } from "phosphor-react-native/src/icons/BookOpenText";
import { BuildingsIcon } from "phosphor-react-native/src/icons/Buildings";
import { CalendarCheckIcon } from "phosphor-react-native/src/icons/CalendarCheck";
import { CalendarDotsIcon } from "phosphor-react-native/src/icons/CalendarDots";
import { CameraIcon } from "phosphor-react-native/src/icons/Camera";
import { CarIcon } from "phosphor-react-native/src/icons/Car";
import { CaretDownIcon } from "phosphor-react-native/src/icons/CaretDown";
import { CaretLeftIcon } from "phosphor-react-native/src/icons/CaretLeft";
import { CaretRightIcon } from "phosphor-react-native/src/icons/CaretRight";
import { CaretUpIcon } from "phosphor-react-native/src/icons/CaretUp";
import { CheckIcon } from "phosphor-react-native/src/icons/Check";
import { CheckCircleIcon } from "phosphor-react-native/src/icons/CheckCircle";
import { ChurchIcon } from "phosphor-react-native/src/icons/Church";
import { CircleNotchIcon } from "phosphor-react-native/src/icons/CircleNotch";
import { ClockIcon } from "phosphor-react-native/src/icons/Clock";
import { CloudIcon } from "phosphor-react-native/src/icons/Cloud";
import { CloudArrowDownIcon } from "phosphor-react-native/src/icons/CloudArrowDown";
import { CloudFogIcon } from "phosphor-react-native/src/icons/CloudFog";
import { CloudLightningIcon } from "phosphor-react-native/src/icons/CloudLightning";
import { CloudRainIcon } from "phosphor-react-native/src/icons/CloudRain";
import { CloudSnowIcon } from "phosphor-react-native/src/icons/CloudSnow";
import { CloudSunIcon } from "phosphor-react-native/src/icons/CloudSun";
import { CompassIcon } from "phosphor-react-native/src/icons/Compass";
import { CopyIcon } from "phosphor-react-native/src/icons/Copy";
import { CrosshairIcon } from "phosphor-react-native/src/icons/Crosshair";
import { DeviceMobileIcon } from "phosphor-react-native/src/icons/DeviceMobile";
import { DotsThreeVerticalIcon } from "phosphor-react-native/src/icons/DotsThreeVertical";
import { DownloadSimpleIcon } from "phosphor-react-native/src/icons/DownloadSimple";
import { DropIcon } from "phosphor-react-native/src/icons/Drop";
import { ExportIcon } from "phosphor-react-native/src/icons/Export";
import { FileTextIcon } from "phosphor-react-native/src/icons/FileText";
import { FlagCheckeredIcon } from "phosphor-react-native/src/icons/FlagCheckered";
import { FootprintsIcon } from "phosphor-react-native/src/icons/Footprints";
import { ForkKnifeIcon } from "phosphor-react-native/src/icons/ForkKnife";
import { GaugeIcon } from "phosphor-react-native/src/icons/Gauge";
import { GlobeIcon } from "phosphor-react-native/src/icons/Globe";
import { HeartIcon } from "phosphor-react-native/src/icons/Heart";
import { HeartbeatIcon } from "phosphor-react-native/src/icons/Heartbeat";
import { HospitalIcon } from "phosphor-react-native/src/icons/Hospital";
import { HouseIcon } from "phosphor-react-native/src/icons/House";
import { InfoIcon } from "phosphor-react-native/src/icons/Info";
import { ListIcon } from "phosphor-react-native/src/icons/List";
import { MagnifyingGlassIcon } from "phosphor-react-native/src/icons/MagnifyingGlass";
import { MapPinIcon } from "phosphor-react-native/src/icons/MapPin";
import { MapPinAreaIcon } from "phosphor-react-native/src/icons/MapPinArea";
import { MapTrifoldIcon } from "phosphor-react-native/src/icons/MapTrifold";
import { MinusIcon } from "phosphor-react-native/src/icons/Minus";
import { MountainsIcon } from "phosphor-react-native/src/icons/Mountains";
import { NavigationArrowIcon } from "phosphor-react-native/src/icons/NavigationArrow";
import { NotePencilIcon } from "phosphor-react-native/src/icons/NotePencil";
import { PaperPlaneRightIcon } from "phosphor-react-native/src/icons/PaperPlaneRight";
import { PathIcon } from "phosphor-react-native/src/icons/Path";
import { PauseIcon } from "phosphor-react-native/src/icons/Pause";
import { PhoneIcon } from "phosphor-react-native/src/icons/Phone";
import { PillIcon } from "phosphor-react-native/src/icons/Pill";
import { PlayIcon } from "phosphor-react-native/src/icons/Play";
import { PlayCircleIcon } from "phosphor-react-native/src/icons/PlayCircle";
import { PlusIcon } from "phosphor-react-native/src/icons/Plus";
import { PlusSquareIcon } from "phosphor-react-native/src/icons/PlusSquare";
import { QrCodeIcon } from "phosphor-react-native/src/icons/QrCode";
import { RobotIcon } from "phosphor-react-native/src/icons/Robot";
import { ShareNetworkIcon } from "phosphor-react-native/src/icons/ShareNetwork";
import { ShieldCheckIcon } from "phosphor-react-native/src/icons/ShieldCheck";
import { ShoppingBagIcon } from "phosphor-react-native/src/icons/ShoppingBag";
import { SirenIcon } from "phosphor-react-native/src/icons/Siren";
import { StackIcon } from "phosphor-react-native/src/icons/Stack";
import { StampIcon } from "phosphor-react-native/src/icons/Stamp";
import { StorefrontIcon } from "phosphor-react-native/src/icons/Storefront";
import { SunIcon } from "phosphor-react-native/src/icons/Sun";
import { TShirtIcon } from "phosphor-react-native/src/icons/TShirt";
import { TrainIcon } from "phosphor-react-native/src/icons/Train";
import { TranslateIcon } from "phosphor-react-native/src/icons/Translate";
import { TrashIcon } from "phosphor-react-native/src/icons/Trash";
import { TrayIcon } from "phosphor-react-native/src/icons/Tray";
import { UmbrellaIcon } from "phosphor-react-native/src/icons/Umbrella";
import { UserIcon } from "phosphor-react-native/src/icons/User";
import { UserPlusIcon } from "phosphor-react-native/src/icons/UserPlus";
import { UsersThreeIcon } from "phosphor-react-native/src/icons/UsersThree";
import { WarningIcon } from "phosphor-react-native/src/icons/Warning";
import { WheelchairIcon } from "phosphor-react-native/src/icons/Wheelchair";
import { WifiSlashIcon } from "phosphor-react-native/src/icons/WifiSlash";
import { XIcon } from "phosphor-react-native/src/icons/X";
import { ICON_SIZE, iconWeight, type IconName, type IconSize, type IconWeight } from "@camino/data/icons";

export { ICON_SIZE };
export type { IconName, IconSize, IconWeight, IconProps };

function withDefaults(Glyph: PhosphorIcon): PhosphorIcon {
  function CaminoIcon({ size = ICON_SIZE.lg, weight, ...rest }: IconProps) {
    const px = typeof size === "number" ? size : Number(size);
    return <Glyph size={px} weight={weight ?? iconWeight(px)} {...rest} />;
  }
  return CaminoIcon;
}

export const Icons = {
  back: withDefaults(ArrowLeftIcon),
  forward: withDefaults(ArrowRightIcon),
  chevronDown: withDefaults(CaretDownIcon),
  chevronLeft: withDefaults(CaretLeftIcon),
  chevronRight: withDefaults(CaretRightIcon),
  chevronUp: withDefaults(CaretUpIcon),
  close: withDefaults(XIcon),
  menu: withDefaults(ListIcon),
  more: withDefaults(DotsThreeVerticalIcon),
  add: withDefaults(PlusIcon),
  remove: withDefaults(MinusIcon),
  check: withDefaults(CheckIcon),
  done: withDefaults(CheckCircleIcon),
  copy: withDefaults(CopyIcon),
  share: withDefaults(ShareNetworkIcon),
  shareIos: withDefaults(ExportIcon),
  addToHome: withDefaults(PlusSquareIcon),
  send: withDefaults(PaperPlaneRightIcon),
  download: withDefaults(DownloadSimpleIcon),
  downloadOffline: withDefaults(CloudArrowDownIcon),
  external: withDefaults(ArrowSquareOutIcon),
  delete: withDefaults(TrashIcon),
  reset: withDefaults(ArrowCounterClockwiseIcon),
  search: withDefaults(MagnifyingGlassIcon),
  play: withDefaults(PlayIcon),
  pause: withDefaults(PauseIcon),
  demo: withDefaults(PlayCircleIcon),
  loading: withDefaults(CircleNotchIcon),
  home: withDefaults(HouseIcon),
  map: withDefaults(MapTrifoldIcon),
  diary: withDefaults(BookOpenTextIcon),
  profile: withDefaults(UserIcon),
  notifications: withDefaults(BellIcon),
  layers: withDefaults(StackIcon),
  language: withDefaults(TranslateIcon),
  device: withDefaults(DeviceMobileIcon),
  apple: withDefaults(AppleLogoIcon),
  document: withDefaults(FileTextIcon),
  empty: withDefaults(TrayIcon),
  info: withDefaults(InfoIcon),
  warning: withDefaults(WarningIcon),
  route: withDefaults(PathIcon),
  place: withDefaults(MapPinAreaIcon),
  pin: withDefaults(MapPinIcon),
  locate: withDefaults(CrosshairIcon),
  navigate: withDefaults(NavigationArrowIcon),
  offRoute: withDefaults(CompassIcon),
  walk: withDefaults(FootprintsIcon),
  finish: withDefaults(FlagCheckeredIcon),
  elevation: withDefaults(MountainsIcon),
  ascent: withDefaults(ArrowUpRightIcon),
  descent: withDefaults(ArrowDownRightIcon),
  pace: withDefaults(GaugeIcon),
  time: withDefaults(ClockIcon),
  schedule: withDefaults(CalendarCheckIcon),
  planner: withDefaults(CalendarDotsIcon),
  offline: withDefaults(WifiSlashIcon),
  journal: withDefaults(NotePencilIcon),
  accommodation: withDefaults(BedIcon),
  water: withDefaults(DropIcon),
  restaurant: withDefaults(ForkKnifeIcon),
  supermarket: withDefaults(BasketIcon),
  shop: withDefaults(ShoppingBagIcon),
  pharmacy: withDefaults(PillIcon),
  hospital: withDefaults(HospitalIcon),
  laundry: withDefaults(TShirtIcon),
  backpack: withDefaults(BackpackIcon),
  bike: withDefaults(BicycleIcon),
  car: withDefaults(CarIcon),
  train: withDefaults(TrainIcon),
  heritage: withDefaults(BankIcon),
  church: withDefaults(ChurchIcon),
  accessibility: withDefaults(WheelchairIcon),
  camera: withDefaults(CameraIcon),
  globe: withDefaults(GlobeIcon),
  favorite: withDefaults(HeartIcon),
  community: withDefaults(UsersThreeIcon),
  addContact: withDefaults(UserPlusIcon),
  credential: withDefaults(QrCodeIcon),
  stamp: withDefaults(StampIcon),
  assistant: withDefaults(RobotIcon),
  partner: withDefaults(StorefrontIcon),
  institution: withDefaults(BuildingsIcon),
  emergency: withDefaults(SirenIcon),
  call: withDefaults(PhoneIcon),
  safety: withDefaults(ShieldCheckIcon),
  checkIn: withDefaults(HeartbeatIcon),
  weather: withDefaults(CloudSunIcon),
  weatherSun: withDefaults(SunIcon),
  weatherCloud: withDefaults(CloudIcon),
  weatherDrizzle: withDefaults(CloudRainIcon),
  weatherRain: withDefaults(UmbrellaIcon),
  weatherStorm: withDefaults(CloudLightningIcon),
  weatherSnow: withDefaults(CloudSnowIcon),
  weatherFog: withDefaults(CloudFogIcon),
} satisfies Record<IconName, PhosphorIcon>;

export function Icon({ name, size = "lg", ...rest }: Omit<IconProps, "size"> & { name: IconName; size?: IconSize | number }) {
  const Glyph = Icons[name];
  return <Glyph size={typeof size === "number" ? size : ICON_SIZE[size]} {...rest} />;
}
