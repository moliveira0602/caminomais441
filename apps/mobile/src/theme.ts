/**
 * Camino+ — tokens de design (React Native). Espelho de apps/web/src/app/globals.css.
 * Fonte: "Sistema de Identidade Camino+ em Movimento.png". Ver DESIGN_SYSTEM.md.
 */
import { Platform, type TextStyle, type ViewStyle } from "react-native";

export const color = {
  navy950: "#031B30",
  navy900: "#082747", // Primária
  navy800: "#0D3460",
  navy700: "#14437A",
  blue700: "#053D8A",
  blue600: "#064AA6", // Secundária
  blue500: "#1F63C4",
  blue100: "#E3EDFB",
  blue50: "#F1F6FD",
  shell500: "#FFC400", // Destaque
  shell600: "#E6AE00",
  shell100: "#FFF4CC",
  shellInk: "#6B4F00",
  warm50: "#F8F6EE",
  canvas: "#F3F5F8",
  surface: "#FFFFFF",
  line: "#E2E8F0",
  lineStrong: "#CBD5E1",
  neutral400: "#94A3BB",
  muted: "#5B6B82",
  ink: "#031B30",
  inkSoft: "#1E3350",
  success: "#15966A",
  successBg: "#E6F5EF",
  warning: "#B9740A",
  warningBg: "#FDF3E1",
  danger: "#C62A39",
  dangerBg: "#FDECEE",
  demo: "#6B21A8",
  demoBg: "#F3E8FF",
} as const;

export const space = { 0: 0, 0.5: 2, 1: 4, 1.5: 6, 2: 8, 2.5: 10, 3: 12, 3.5: 14, 4: 16, 5: 20, 6: 24, 7: 28, 8: 32, 10: 40, 12: 48 } as const;
export const radius = { xs: 6, sm: 8, md: 12, lg: 14, xl: 20, full: 999 } as const;

export const font = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  extrabold: "Inter_800ExtraBold",
  serif: "SourceSerif4_400Regular",
  serifItalic: "SourceSerif4_400Regular_Italic",
  serifSemibold: "SourceSerif4_600SemiBold",
} as const;
export type FontWeightName = "regular" | "medium" | "semibold" | "bold" | "extrabold";

/** Escala tipográfica (tamanho / entrelinha / tracking). */
export const type = {
  display: { fontSize: 34, lineHeight: 38, letterSpacing: -1.1, fontFamily: font.bold },
  h1: { fontSize: 26, lineHeight: 31, letterSpacing: -0.7, fontFamily: font.bold },
  h2: { fontSize: 21, lineHeight: 26, letterSpacing: -0.45, fontFamily: font.bold },
  h3: { fontSize: 18, lineHeight: 23, letterSpacing: -0.3, fontFamily: font.semibold },
  h4: { fontSize: 16, lineHeight: 21, letterSpacing: -0.2, fontFamily: font.semibold },
  h5: { fontSize: 15, lineHeight: 20, letterSpacing: -0.1, fontFamily: font.semibold },
  h6: { fontSize: 14, lineHeight: 19, letterSpacing: 0, fontFamily: font.semibold },
  body: { fontSize: 15, lineHeight: 22, letterSpacing: -0.1, fontFamily: font.regular },
  bodySm: { fontSize: 14, lineHeight: 20, letterSpacing: -0.05, fontFamily: font.regular },
  label: { fontSize: 13, lineHeight: 17, letterSpacing: 0, fontFamily: font.semibold },
  caption: { fontSize: 12, lineHeight: 16, letterSpacing: 0, fontFamily: font.regular },
  micro: { fontSize: 11, lineHeight: 14, letterSpacing: 0.3, fontFamily: font.semibold },
  button: { fontSize: 16, lineHeight: 20, letterSpacing: -0.15, fontFamily: font.semibold },
  number: { fontSize: 20, lineHeight: 24, letterSpacing: -0.5, fontFamily: font.bold, fontVariant: ["tabular-nums"] },
  numberLg: { fontSize: 28, lineHeight: 32, letterSpacing: -0.9, fontFamily: font.bold, fontVariant: ["tabular-nums"] },
  editorial: { fontSize: 19, lineHeight: 28, letterSpacing: -0.1, fontFamily: font.serif },
} satisfies Record<string, TextStyle>;
export type TypeVariant = keyof typeof type;

export const shadow = {
  card: Platform.select<ViewStyle>({
    web: { boxShadow: "0 1px 2px rgba(8,39,71,0.06), 0 2px 8px rgba(8,39,71,0.05)" } as ViewStyle,
    default: { shadowColor: "#082747", shadowOpacity: 0.07, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  }),
  raised: Platform.select<ViewStyle>({
    web: { boxShadow: "0 4px 16px rgba(8,39,71,0.12), 0 1px 3px rgba(8,39,71,0.08)" } as ViewStyle,
    default: { shadowColor: "#082747", shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  }),
  sheet: Platform.select<ViewStyle>({
    web: { boxShadow: "0 -8px 32px rgba(8,39,71,0.16)" } as ViewStyle,
    default: { shadowColor: "#082747", shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: -6 }, elevation: 12 },
  }),
};

/** Área mínima de toque (WCAG 2.5.8 / HIG). */
export const HIT = 44;
export const TAB_BAR_HEIGHT = 62;
export const MAX_CONTENT_WIDTH = 720;
