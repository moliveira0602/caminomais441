import { useEffect } from "react";
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming, Easing } from "react-native-reanimated";

/** Preenchimento animado de barra de progresso (0–100). Nativo: Reanimated. Na web: ver progress-fill.web.tsx (GSAP). */
export function ProgressFill({ value, color, height, radius }: { value: number; color: string; height: number | string; radius: number }) {
  const w = useSharedValue(0);
  useEffect(() => { w.set(withTiming(value, { duration: 900, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System })); }, [value, w]);
  const style = useAnimatedStyle(() => ({ width: `${w.value}%` }));
  return <Animated.View style={[{ height: height as number, borderRadius: radius, backgroundColor: color }, style]} />;
}
