import { useLayoutEffect, useRef, type ElementRef, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import gsap from "gsap";
import { GSAP_EASE, MAX_STAGGER, STAGGER } from "./tokens";

/**
 * Filhos diretos entram em sequência (GSAP). Não altera o layout (sem invólucros por filho);
 * com «reduzir movimento» o conteúdo aparece logo, completo.
 */
export function Stagger({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const ref = useRef<ElementRef<typeof View>>(null);
  useLayoutEffect(() => {
    const el = ref.current as unknown as HTMLElement | null;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const kids = Array.from(el.children).slice(0, MAX_STAGGER);
      gsap.from(kids, { autoAlpha: 0, y: 18, duration: 0.6, ease: GSAP_EASE, stagger: STAGGER, clearProps: "opacity,visibility,transform" });
    });
    return () => mm.revert();
  }, []);
  return <View ref={ref} style={style}>{children}</View>;
}
