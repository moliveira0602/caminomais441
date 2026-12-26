import { useEffect, type ReactNode } from "react";
import Animated, { Easing, ReduceMotion, interpolate, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { LIVE, type LiveKind } from "./live-icon-spec";

/** Ícone «vivo» (vento a oscilar, chuva a cair, sol a rodar…). Nativo: Reanimated. Na web: live-icon.web.tsx (Framer Motion). */
export function LiveIcon({ kind, size = 22, children }: { kind: LiveKind; size?: number; children: ReactNode }) {
  const spec = LIVE[kind];
  const k = size / 22;
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = 0;
    p.value = withRepeat(
      withTiming(1, { duration: spec.ms, easing: spec.linear ? Easing.linear : Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System }),
      -1, !spec.restart, undefined, ReduceMotion.System,
    );
  }, [p, spec]);
  const style = useAnimatedStyle(() => {
    const at = (r: [number, number] | undefined, d: number) => (r ? interpolate(p.value, [0, 1], r) : d);
    return {
      opacity: at(spec.opacity, 1),
      transform: [{ translateX: at(spec.x, 0) * k }, { translateY: at(spec.y, 0) * k }, { rotate: `${at(spec.rotate, 0)}deg` }, { scale: at(spec.scale, 1) }],
    };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}
