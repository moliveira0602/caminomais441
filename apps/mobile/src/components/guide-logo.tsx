import { Image } from "react-native";

/** Logótipo do guia Tio Santiago (fundo transparente, texto escuro: usar só sobre fundos claros). */
export function GuideLogo({ width = 180 }: { width?: number }) {
  return (
    <Image
      source={require("../../assets/images/tio-santiago-logo.png")}
      style={{ width, height: Math.round((width * 354) / 900) }}
      resizeMode="contain" accessibilityLabel="Tio Santiago" accessibilityIgnoresInvertColors
    />
  );
}
