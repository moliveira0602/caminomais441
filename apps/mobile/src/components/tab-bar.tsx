import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Icons } from "@/components/icon";
import * as Haptics from "expo-haptics";
import { color, font, shadow, TAB_BAR_HEIGHT } from "@/theme";
import { ShellMark } from "./shell";
import { Text } from "./ui";
import { useT } from "@/i18n";
import { emitTabReselect } from "@/utils/tab-events";
import { PressableScale } from "@/motion";

const ICONS = { index: Icons.home, mapa: Icons.map, diario: Icons.diary, perfil: Icons.profile } as const;
const LABEL_KEYS: Record<string, string> = { index: "nav.home", mapa: "nav.map", caminho: "nav.camino", diario: "nav.journal", perfil: "nav.profile" };

/**
 * Navegação inferior fiel à referência: Início · Mapa · [concha] · Diário · Perfil.
 * O botão central (concha dourada sobre Forest Black) abre "O meu Caminho".
 */
export function CaminoTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { t } = useT();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 6), height: TAB_BAR_HEIGHT + Math.max(insets.bottom, 6) }]}>
      <View style={styles.inner}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = t(LABEL_KEYS[route.name] ?? route.name);
          const onPress = () => {
            if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
            if (!focused) navigateToTab(route.key);
            else emitTabReselect(route.name);
          };
          if (route.name === "caminho") {
            return (
              <PressableScale scaleTo={0.9} key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: focused }} style={styles.centerWrap} hitSlop={4}>
                <View style={[styles.center, focused && styles.centerActive]}>
                  <ShellMark size={40} />
                </View>
              </PressableScale>
            );
          }
          const Icon = ICONS[route.name as keyof typeof ICONS] ?? Icons.home;
          const tint = focused ? color.textPrimary : color.textSecondary;
          return (
            <PressableScale scaleTo={0.9} key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: focused }} style={styles.item}>
              {focused ? <View style={styles.marker} /> : null}
              <Icon size={23} color={tint} weight={focused ? "fill" : "regular"} />
              <Text style={[styles.label, { color: tint, fontFamily: focused ? font.bold : font.medium }]} numberOfLines={1}>{label}</Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: color.white, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border, ...shadow.sheet },
  inner: { flexDirection: "row", alignItems: "center", height: TAB_BAR_HEIGHT, width: "100%", maxWidth: 560, alignSelf: "center" },
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3, height: "100%" },
  label: { fontSize: 12.5, lineHeight: 15, letterSpacing: 0 },
  centerWrap: { flex: 1, alignItems: "center", justifyContent: "center", height: "100%" },
  center: { width: 66, height: 66, borderRadius: 33, backgroundColor: color.surfaceDark, alignItems: "center", justifyContent: "center", marginTop: -20, borderWidth: 3, borderColor: color.white, ...shadow.raised },
  centerActive: { borderColor: color.primary },
  marker: { position: "absolute", top: 0, width: 30, height: 4, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, backgroundColor: color.primary },
});
