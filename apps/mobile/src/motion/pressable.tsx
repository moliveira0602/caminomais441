import { useState } from "react";
import { Pressable, type PressableProps, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export type PressableScaleProps = Omit<PressableProps, "style"> & { style?: StyleProp<ViewStyle> | ((s: PressableStateCallbackType) => StyleProp<ViewStyle>); scaleTo?: number };

/** Pressable com resposta de toque em mola (escala). Nativo: Reanimated. Na web: ver pressable.web.tsx (Framer Motion). */
export function PressableScale({ style, scaleTo = 0.97, onPressIn, onPressOut, ...rest }: PressableScaleProps) {
  const s = useSharedValue(1);
  const [pressed, setPressed] = useState(false);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => { setPressed(true); s.set(withSpring(scaleTo, { damping: 18, stiffness: 420, reduceMotion: ReduceMotion.System })); onPressIn?.(e); }}
      onPressOut={(e) => { setPressed(false); s.set(withSpring(1, { damping: 14, stiffness: 320, reduceMotion: ReduceMotion.System })); onPressOut?.(e); }}
      style={[typeof style === "function" ? style({ pressed, hovered: false }) : style, anim] as never}
    />
  );
}
