import { useRef, useState, type ElementRef } from "react";
import { Pressable, type PressableProps, type PressableStateCallbackType, type StyleProp, type ViewStyle } from "react-native";
import { animate } from "motion";

export type PressableScaleProps = Omit<PressableProps, "style"> & { style?: StyleProp<ViewStyle> | ((s: PressableStateCallbackType) => StyleProp<ViewStyle>); scaleTo?: number };
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Pressable com toque (escala) e hover (leve elevação) em mola — Framer Motion, animando o elemento DOM. */
export function PressableScale({ style, scaleTo = 0.97, onPressIn, onPressOut, onHoverIn, onHoverOut, disabled, ...rest }: PressableScaleProps) {
  const ref = useRef<ElementRef<typeof Pressable>>(null);
  const [pressed, setPressed] = useState(false);
  const to = (keyframes: Record<string, number>, spring: { stiffness: number; damping: number }) => {
    const el = ref.current as unknown as HTMLElement | null;
    if (el && !reduced() && !disabled) animate(el, keyframes, { type: "spring", ...spring });
  };
  return (
    <Pressable
      {...rest}
      ref={ref}
      disabled={disabled}
      onPressIn={(e) => { setPressed(true); to({ scale: scaleTo }, { stiffness: 500, damping: 30 }); onPressIn?.(e); }}
      onPressOut={(e) => { setPressed(false); to({ scale: 1, y: 0 }, { stiffness: 380, damping: 18 }); onPressOut?.(e); }}
      onHoverIn={(e) => { to({ y: -2 }, { stiffness: 400, damping: 22 }); onHoverIn?.(e); }}
      onHoverOut={(e) => { to({ y: 0 }, { stiffness: 400, damping: 22 }); onHoverOut?.(e); }}
      style={typeof style === "function" ? style({ pressed, hovered: false }) : style}
    />
  );
}
