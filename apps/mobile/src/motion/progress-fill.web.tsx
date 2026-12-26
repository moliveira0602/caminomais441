import { useEffect, useRef, type ElementRef } from "react";
import { View } from "react-native";
import gsap from "gsap";
import { GSAP_EASE } from "./tokens";

/** Preenchimento animado de barra de progresso (0–100) com GSAP. */
export function ProgressFill({ value, color, height, radius }: { value: number; color: string; height: number | string; radius: number }) {
  const ref = useRef<ElementRef<typeof View>>(null);
  useEffect(() => {
    const el = ref.current as unknown as HTMLElement | null;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tween = gsap.fromTo(el, { width: reduce ? `${value}%` : "0%" }, { width: `${value}%`, duration: reduce ? 0 : 0.9, ease: GSAP_EASE });
    return () => { tween.kill(); };
  }, [value]);
  return <View ref={ref} style={{ height: height as number, borderRadius: radius, backgroundColor: color }} />;
}
