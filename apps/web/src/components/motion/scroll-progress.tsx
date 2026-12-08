"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** Barra amarela fina sob o cabeçalho que mostra quanto da página já foi lido. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return <motion.div aria-hidden style={{ scaleX }} className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-shell-500" />;
}
