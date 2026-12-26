import type { CSSProperties, ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { StyleSheet } from "react-native";
import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT } from "./tokens";

/** Entrada suave (sobe + aparece) com Framer Motion; sem movimento se o sistema pedir «reduzir movimento». */
export function Reveal({ children, index = 0, delay = 0, style }: { children: ReactNode; index?: number; delay?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const flat = StyleSheet.flatten(style) as CSSProperties | undefined;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT, delay: delay + index * 0.07 }}
      style={{ display: "flex", flexDirection: "column", alignItems: "stretch", minWidth: 0, ...flat }}
    >
      {children}
    </motion.div>
  );
}
