import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from "react-native";
import { ShellMark } from "@/components/shell";
import { alpha, color } from "@/theme";

const TRACK = 120;
const BAR = 44;

/**
 * Ecrã de carregamento: concha a respirar e um troço dourado a percorrer o caminho.
 * Mostra-se só enquanto fontes, perfil e rota carregam (sem espera artificial). Na web é public/index.html que
 * desenha o mesmo, antes de o JavaScript chegar: manter medidas e tempos iguais nos dois sítios.
 * Não usa texto porque as fontes ainda não estão carregadas.
 */
export function Preloader({ onLayout }: { onLayout?: () => void }) {
  const [v] = useState(() => ({ pulse: new Animated.Value(0), run: new Animated.Value(0) }));
  useEffect(() => {
    let alive = true;
    const useNativeDriver = Platform.OS !== "web";
    const half = (toValue: number) => Animated.timing(v.pulse, { toValue, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver });
    const loop = Animated.parallel([
      Animated.loop(Animated.sequence([half(1), half(0)])),
      Animated.loop(Animated.timing(v.run, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.ease), useNativeDriver })),
    ]);
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => { if (alive && !reduce) loop.start(); }).catch(() => {});
    return () => { alive = false; loop.stop(); };
  }, [v]);

  return (
    <View style={styles.page} onLayout={onLayout} accessible accessibilityRole="progressbar" accessibilityLabel="Camino+">
      <Animated.View style={{ transform: [{ scale: v.pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }] }}>
        <ShellMark size={96} />
      </Animated.View>
      <View style={styles.below}>
        <View style={styles.track}>
          <Animated.View style={[styles.bar, { transform: [{ translateX: v.run.interpolate({ inputRange: [0, 1], outputRange: [-BAR, TRACK] }) }] }]} />
        </View>
      </View>
    </View>
  );
}

/** Em nativo não há nada a retirar: o ecrã seguinte substitui este. */
export function dismissPreloader() {}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.surfaceDark, alignItems: "center", justifyContent: "center" },
  below: { height: 57, justifyContent: "center" }, // mesma altura do nome no ecrã de abertura: a concha não salta
  track: { width: TRACK, height: 4, borderRadius: 2, overflow: "hidden", backgroundColor: alpha(color.white, 0.16) },
  bar: { width: BAR, height: 4, borderRadius: 2, backgroundColor: color.primary },
});
