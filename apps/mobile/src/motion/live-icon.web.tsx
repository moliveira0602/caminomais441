import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { LIVE, type LiveKind } from "./live-icon-spec";

/** Ícone «vivo» na web: Framer Motion em ciclo infinito (parado se o sistema pedir menos movimento). */
export function LiveIcon({ kind, size = 22, children }: { kind: LiveKind; size?: number; children: ReactNode }) {
  const spec = LIVE[kind];
  const reduce = useReducedMotion();
  const k = size / 22;
  const sc = (r?: [number, number]) => (r ? [r[0] * k, r[1] * k] : undefined);
  const animate = reduce ? undefined : { x: sc(spec.x), y: sc(spec.y), rotate: spec.rotate, scale: spec.scale, opacity: spec.opacity };
  return (
    <motion.div
      animate={animate}
      transition={{ duration: spec.ms / 1000, repeat: Infinity, repeatType: spec.restart ? "loop" : "reverse", ease: spec.linear ? "linear" : "easeInOut" }}
      style={{ display: "flex", willChange: "transform" }}
    >
      {children}
    </motion.div>
  );
}
