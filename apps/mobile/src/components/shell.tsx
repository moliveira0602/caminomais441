import { Text, View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import { SHELL_PATH, SHELL_VIEWBOX } from "@camino/data/brand";
import { color, font } from "@/theme";

/**
 * Concha Camino+ — símbolo oficial (vetorizado do ícone fornecido pelo cliente).
 * Fonte única em packages/data/src/brand.ts.
 */
export function ShellMark({ size = 24, fill = color.shell500 }: { size?: number; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox={SHELL_VIEWBOX} pointerEvents="none">
      <Path d={SHELL_PATH} fill={fill} fillRule="evenodd" />
    </Svg>
  );
}

/** Ícone da app — concha amarela sobre navy, cantos suaves. */
export function AppIcon({ size = 40, style }: { size?: number; style?: ViewStyle }) {
  return (
    <View style={[{ width: size, height: size, borderRadius: size * 0.24, backgroundColor: color.navy900, alignItems: "center", justifyContent: "center" }, style]}>
      <ShellMark size={size * 0.78} />
    </View>
  );
}

/** Logótipo: concha + "Camino" + "+" amarelo. inverse=true para fundos navy. */
export function Logo({ size = 22, inverse = false, withIcon = true }: { size?: number; inverse?: boolean; withIcon?: boolean }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Camino+" style={{ flexDirection: "row", alignItems: "center", gap: size * 0.4 }}>
      {withIcon ? (inverse ? <ShellMark size={size * 1.35} /> : <AppIcon size={size * 1.6} />) : null}
      <Text style={{ fontFamily: font.bold, fontSize: size, letterSpacing: -size * 0.045, color: inverse ? "#fff" : color.navy950, lineHeight: size * 1.15 }}>
        Camino<Text style={{ color: color.shell500 }}>+</Text>
      </Text>
    </View>
  );
}

/** Seta amarela do Caminho — iconografia exclusiva. */
export function CaminoArrow({ size = 24, fill = color.shell500 }: { size?: number; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3 12h15M12.5 5.5 19 12l-6.5 6.5" stroke={fill} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}
