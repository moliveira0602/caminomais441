"use client";

/**
 * Motion (Framer Motion) — configuração global: respeita «reduzir movimento» do sistema e usa a mesma
 * curva de saída da coreografia GSAP, para que as duas bibliotecas pareçam uma só.
 */
import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.8 } as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: 0.45, ease: EASE_OUT }}>{children}</MotionConfig>;
}
