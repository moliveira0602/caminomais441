import type { ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, View, type ScrollViewProps, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import { StatusBar } from "expo-status-bar";
import { color, MAX_CONTENT_WIDTH, space, TAB_BAR_HEIGHT } from "@/theme";
import { IconButton, Text } from "./ui";
import { useT } from "@/i18n";
import { Stagger } from "@/motion";

/** Cabeçalho escuro (Forest Black) da app (ecrãs secundários). Título centrado como na referência. */
export function AppHeader({ title, back = true, right, children }: { title?: string; back?: boolean; right?: ReactNode; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { t } = useT();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
      <StatusBar style="light" />
      <View style={styles.headerRow}>
        <View style={styles.side}>
          {back ? (
            <IconButton label={t("common.back")} tone="inverse" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}>
              <Icons.back size={24} color={color.white} />
            </IconButton>
          ) : null}
        </View>
        {title ? <Text variant="h4" tone="white" numberOfLines={1} accessibilityRole="header" style={{ flex: 1, textAlign: "center" }}>{title}</Text> : <View style={{ flex: 1 }} />}
        <View style={[styles.side, { alignItems: "flex-end" }]}>{right}</View>
      </View>
      {children}
    </View>
  );
}

/** Contentor de ecrã com scroll, fundo canvas, largura máxima em ecrãs grandes e espaço para a tab bar. */
export function Screen({ children, withTabBar = false, contentStyle, scroll = true, ...rest }: { children: ReactNode; withTabBar?: boolean; contentStyle?: StyleProp<ViewStyle>; scroll?: boolean } & ScrollViewProps) {
  const insets = useSafeAreaInsets();
  const bottom = (withTabBar ? TAB_BAR_HEIGHT + 12 : 0) + insets.bottom + space[6];
  const inner = scroll ? <Stagger style={[styles.inner, contentStyle]}>{children}</Stagger> : <View style={[styles.inner, contentStyle]}>{children}</View>;
  if (!scroll) return <View style={[styles.screen, { paddingBottom: bottom }]}>{inner}</View>;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: bottom }} keyboardShouldPersistTaps="handled" {...rest}>
      {inner}
    </ScrollView>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, backgroundColor: color.background }}>{children}</View>;
}

const styles = StyleSheet.create({
  header: { backgroundColor: color.surfaceDark, paddingBottom: 8, ...(Platform.OS === "web" ? { position: "sticky" as "relative", top: 0, zIndex: 10 } : null) },
  headerRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 6, minHeight: 48, width: "100%", maxWidth: MAX_CONTENT_WIDTH + 40, alignSelf: "center" },
  side: { width: 52 },
  screen: { flex: 1, backgroundColor: color.background },
  inner: { width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
});
