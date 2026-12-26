/**
 * Camino+ — tokens de design (React Native). «Heritage meets Technology».
 * Fonte única de cor, tipografia, espaço, raio e sombra do app; apps/web/src/app/globals.css espelha a mesma paleta.
 * Regras de uso e contrastes medidos: DESIGN_SYSTEM.md. Nenhum componente deve ter cores fixas.
 */
import { Platform, type TextStyle, type ViewStyle } from "react-native";

/** Cores institucionais — só para construir os tokens semânticos abaixo. */
const brand = { gold: "#FFB800", forest: "#262B24", green: "#53634A", earth: "#805739", cream: "#F5F1E8" } as const;

/** Acrescenta transparência a um token (#RRGGBB → rgba), para véus e realces sem criar cores novas. */
export function alpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export const color = {
  // Superfícies
  background: brand.cream,
  surface: "#FFFFFF",
  surfaceSecondary: "#E3E7DC",
  surfaceSecondaryHover: "#D5DACB",
  surfaceMuted: "#F4F3EC", // blocos dentro de um cartão e estado premido
  surfaceDark: brand.forest, // cabeçalhos e painéis escuros
  surfaceDarkRaised: "#363E32",

  // Texto
  textPrimary: brand.forest,
  textSecondary: "#65665E",
  textPlaceholder: "#74756C",
  onDark: brand.cream,
  onDarkMuted: "#B5BCAF",
  white: "#FFFFFF",
  black: "#000000", // só para véus sobre fotografia

  // Contornos (borderStrong ≥ 3:1: campos e controlos)
  border: "#DDDCD3",
  borderStrong: "#8A8B80",
  track: "#E6E4DA", // calha das barras de progresso e skeletons

  // Ação principal: Camino Gold com texto Forest Black (nunca branco)
  primary: brand.gold,
  primaryHover: "#E5A600",
  primaryForeground: brand.forest,
  primarySoft: "#FFF1CC",
  primaryInk: "#6E4F00", // texto sobre primarySoft

  // Percurso, categorias e elementos secundários: Pilgrim Green
  secondary: brand.green,
  secondaryStrong: "#3F4C38",

  // Tio Santiago, história e cultura: Earth Brown
  earth: brand.earth,
  earthSoft: "#F3E9DF",

  // Estado — cor, texto legível, fundo e contorno
  success: "#398052", successText: "#2C6641", successBg: "#E4F0E7", successBorder: "#BFDBC7",
  warning: "#D99024", warningText: "#84540B", warningBg: "#FBF0DC", warningBorder: "#F0D6A8",
  danger: "#C44747", dangerText: "#A83434", dangerBg: "#FAE9E7", dangerBorder: "#EFC5C1",
  info: "#467A9B", infoText: "#335F7B", infoBg: "#E4EEF3", infoBorder: "#BFD5E1",
  demo: "#6A4C7D", demoBg: "#F0EAF4", demoBorder: "#D9CBE2", // dados de demonstração: sempre inconfundíveis
} as const;

/**
 * Tema escuro — preparado, ainda sem seletor (o app declara `userInterfaceStyle: "light"`).
 * Só redefine o que muda; quando houver alternância de tema, combina-se com `color`.
 */
export const colorDark: Partial<Record<keyof typeof color, string>> = {
  background: brand.forest, surface: "#363E32", surfaceSecondary: "#424B3D", surfaceMuted: "#3D4638",
  textPrimary: brand.cream, textSecondary: "#B5BCAF", textPlaceholder: "#9AA293",
  border: "#495344", borderStrong: "#7C8775", track: "#495344",
};

/** Cor de cada categoria de ponto de interesse (mapa, serviços, listas). Todas ≥ 3:1 sobre branco. */
export const categoryColor = {
  accommodation: brand.green, water: "#467A9B", pharmacy: "#398052", hospital: "#C44747",
  church: brand.earth, restaurant: "#B4622A", supermarket: "#6A4C7D", heritage: "#5E3E27",
  taxi: "#94700F", transport: "#2F6B6B", laundry: "#5F7F8C", bike: "#A14A68", gear: "#6C7A33", local: "#A4482F",
} as const;

export const space = { 0: 0, 0.5: 2, 1: 4, 1.5: 6, 2: 8, 2.5: 10, 3: 12, 3.5: 14, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 10: 40, 12: 48 } as const;
export const radius = { xs: 6, sm: 8, md: 12, lg: 16, xl: 22, full: 999 } as const;

export const font = {
  regular: "AtkinsonHyperlegibleNext_400Regular",
  medium: "AtkinsonHyperlegibleNext_500Medium",
  semibold: "AtkinsonHyperlegibleNext_600SemiBold",
  bold: "AtkinsonHyperlegibleNext_700Bold",
  extrabold: "AtkinsonHyperlegibleNext_800ExtraBold",
  /** Só para a marca (wordmark Camino+) — mantém a tipografia original da logo. */
  logo: "Inter_700Bold",
  serif: "SourceSerif4_400Regular",
  serifItalic: "SourceSerif4_400Regular_Italic",
  serifSemibold: "SourceSerif4_600SemiBold",
} as const;
export type FontWeightName = "regular" | "medium" | "semibold" | "bold" | "extrabold";

/** Escala tipográfica (tamanho / entrelinha / tracking). */
export const type = {
  // Pensada para uso em movimento (a caminhar, ao sol, de relance): corpo ≥ 17 px, sem tracking negativo,
  // entrelinha ≥ 1.35, pesos mais firmes e fonte Atkinson Hyperlegible Next (formas de letra inconfundíveis).
  display: { fontSize: 36, lineHeight: 42, letterSpacing: -0.3, fontFamily: font.bold },
  h1: { fontSize: 29, lineHeight: 35, letterSpacing: -0.2, fontFamily: font.bold },
  h2: { fontSize: 24, lineHeight: 30, letterSpacing: -0.1, fontFamily: font.bold },
  h3: { fontSize: 21, lineHeight: 27, letterSpacing: 0, fontFamily: font.bold },
  h4: { fontSize: 18, lineHeight: 24, letterSpacing: 0, fontFamily: font.bold },
  h5: { fontSize: 17, lineHeight: 23, letterSpacing: 0, fontFamily: font.bold },
  h6: { fontSize: 16, lineHeight: 22, letterSpacing: 0, fontFamily: font.semibold },
  body: { fontSize: 17, lineHeight: 25, letterSpacing: 0, fontFamily: font.medium },
  bodySm: { fontSize: 16, lineHeight: 23, letterSpacing: 0, fontFamily: font.medium },
  label: { fontSize: 15, lineHeight: 20, letterSpacing: 0.1, fontFamily: font.bold },
  caption: { fontSize: 14, lineHeight: 19, letterSpacing: 0.1, fontFamily: font.medium },
  micro: { fontSize: 12.5, lineHeight: 16, letterSpacing: 0.4, fontFamily: font.bold },
  button: { fontSize: 17, lineHeight: 22, letterSpacing: 0, fontFamily: font.bold },
  number: { fontSize: 23, lineHeight: 28, letterSpacing: -0.2, fontFamily: font.bold, fontVariant: ["tabular-nums"] },
  numberLg: { fontSize: 32, lineHeight: 37, letterSpacing: -0.4, fontFamily: font.bold, fontVariant: ["tabular-nums"] },
  editorial: { fontSize: 20, lineHeight: 30, letterSpacing: 0, fontFamily: font.serif },
} satisfies Record<string, TextStyle>;
export type TypeVariant = keyof typeof type;

export const shadow = {
  card: Platform.select<ViewStyle>({
    web: { boxShadow: "0 1px 2px rgba(38,43,36,0.06), 0 2px 8px rgba(38,43,36,0.05)" } as ViewStyle,
    default: { shadowColor: brand.forest, shadowOpacity: 0.07, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  }),
  raised: Platform.select<ViewStyle>({
    web: { boxShadow: "0 4px 16px rgba(38,43,36,0.12), 0 1px 3px rgba(38,43,36,0.08)" } as ViewStyle,
    default: { shadowColor: brand.forest, shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  }),
  sheet: Platform.select<ViewStyle>({
    web: { boxShadow: "0 -8px 32px rgba(38,43,36,0.16)" } as ViewStyle,
    default: { shadowColor: brand.forest, shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: -6 }, elevation: 12 },
  }),
};

/** Área mínima de toque (WCAG 2.5.8 / HIG). */
export const HIT = 44;
export const TAB_BAR_HEIGHT = 62;
export const MAX_CONTENT_WIDTH = 720;
