import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, Platform, Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "@/components/ui";
import { shadow, TAB_BAR_HEIGHT } from "@/theme";

const DEFAULT_W = 118;
const H = 52;
const PEEK = 52; // recolhido: só o ícone fica à vista
const AUTO_HIDE_MS = 4500;

/**
 * Botão flutuante encostado a uma borda, com só metade visível (não tapa o conteúdo).
 * 1.º toque: sai por inteiro; 2.º toque: executa a ação. Recolhe sozinho passados uns segundos.
 */
export function EdgeFab({ side, label, caption, icon, background, bottomExtra = 0, width = DEFAULT_W, onPress }: {
  side: "left" | "right"; label: string; caption: string; icon: ReactNode; background: string; bottomExtra?: number; width?: number; onPress: () => void;
}) {
  const W = width;
  const insets = useSafeAreaInsets();
  const hidden = side === "right" ? W - PEEK : -(W - PEEK);
  const [x] = useState(() => new Animated.Value(hidden));
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const slide = useCallback((to: number) => {
    Animated.timing(x, { toValue: to, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== "web" }).start();
  }, [x]);

  const collapse = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setOpen(false);
    slide(hidden);
  }, [slide, hidden]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const press = () => {
    if (!open) {
      setOpen(true);
      slide(0);
      timer.current = setTimeout(collapse, AUTO_HIDE_MS);
      return;
    }
    collapse();
    onPress();
  };

  const right = side === "right";
  return (
    <Animated.View
      style={[styles.wrap, right ? { right: 0 } : { left: 0 }, { bottom: TAB_BAR_HEIGHT + Math.max(insets.bottom, 6) + 18 + bottomExtra, transform: [{ translateX: x }] }]}
      pointerEvents="box-none"
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        onPress={press}
        style={({ pressed }) => [
          styles.btn,
          { width: W, backgroundColor: background, flexDirection: right ? "row" : "row-reverse" },
          right ? { borderTopLeftRadius: H / 2, borderBottomLeftRadius: H / 2, paddingLeft: 14 } : { borderTopRightRadius: H / 2, borderBottomRightRadius: H / 2, paddingRight: 3 },
          pressed && { opacity: 0.9 },
        ]}
      >
        {icon}
        <Text variant="label" tone="white" style={styles.label} numberOfLines={1}>{caption}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", zIndex: 20 },
  btn: { height: H, alignItems: "center", gap: 14, ...shadow.raised },
  label: { fontFamily: "AtkinsonHyperlegibleNext_800ExtraBold", fontSize: 16, letterSpacing: 0.3 },
});
