import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";

/** Entrada suave (sobe + aparece). Nativo: Reanimated. Na web: ver reveal.web.tsx (Framer Motion). */
export function Reveal({ children, index = 0, delay = 0, style }: { children: ReactNode; index?: number; delay?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={FadeInDown.delay(delay * 1000 + index * 70).duration(450).springify().damping(22).reduceMotion(ReduceMotion.System)} style={style}>
      {children}
    </Animated.View>
  );
}
