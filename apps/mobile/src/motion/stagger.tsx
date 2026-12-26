import { Children, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { Reveal } from "./reveal";
import { MAX_STAGGER } from "./tokens";

/** Filhos entram em sequência. Nativo: Reanimated por filho. Na web: ver stagger.web.tsx (GSAP). */
export function Stagger({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const items = Children.toArray(children);
  return (
    <View style={style}>
      {items.map((child, i) => (i < MAX_STAGGER ? <Reveal key={(child as { key?: string }).key ?? i} index={i}>{child}</Reveal> : child))}
    </View>
  );
}
