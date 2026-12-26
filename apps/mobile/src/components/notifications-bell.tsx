import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import { IconButton, Text } from "@/components/ui";
import { useNotifications, type AppNotification } from "@/hooks/use-notifications";
import { useT } from "@/i18n";
import { alpha, color, font, radius, shadow, space } from "@/theme";

const LOOK: Record<AppNotification["kind"], { icon: (typeof Icons)["walk"]; tint: string; soft: string }> = {
  weather: { icon: Icons.weather, tint: color.warningText, soft: color.warningBg },
  offRoute: { icon: Icons.offRoute, tint: color.dangerText, soft: color.dangerBg },
  departure: { icon: Icons.backpack, tint: color.primaryInk, soft: color.primarySoft },
  done: { icon: Icons.finish, tint: color.successText, soft: color.successBg },
};

/** Sino da Início: contador de avisos por ler e popup com a lista (ou «sem notificações»). */
export function NotificationsBell() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const { items, unread, markAllRead } = useNotifications();

  // Marca como lido ao fechar: enquanto o popup está aberto vê-se o que é novo.
  const close = () => { setOpen(false); if (unread) markAllRead(); };

  return (
    <>
      <IconButton label={unread ? `${t("notif.title")}. ${t("notif.unread", { n: unread })}` : t("notif.title")} tone="inverse" onPress={() => setOpen(true)}>
        <Icons.notifications size={22} color={color.white} />
        {unread ? (
          <View style={styles.count} pointerEvents="none">
            <Text maxFontSizeMultiplier={1} style={styles.countText}>{unread > 9 ? "9+" : unread}</Text>
          </View>
        ) : null}
      </IconButton>

      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
        <Pressable style={styles.backdrop} onPress={close} accessibilityLabel={t("common.close")} />
        <View style={[styles.popup, { top: insets.top + 56 }]} accessibilityViewIsModal>
          <View style={styles.head}>
            <Text variant="h4" accessibilityRole="header" style={{ flex: 1 }}>{t("notif.title")}</Text>
            <IconButton label={t("common.close")} onPress={close}><Icons.close size={20} color={color.textPrimary} /></IconButton>
          </View>
          {items.length ? (
            <ScrollView style={{ maxHeight: 380 }}>
              {items.map((n) => {
                const look = LOOK[n.kind];
                return (
                  <Pressable
                    key={n.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${n.title}. ${n.body}`}
                    onPress={() => { close(); router.push(n.href); }}
                    style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surfaceMuted }]}
                  >
                    <View style={[styles.icon, { backgroundColor: look.soft }]}><look.icon size={20} color={look.tint} /></View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text variant="label">{n.title}</Text>
                      <Text variant="caption" tone="textSecondary" style={{ marginTop: 2 }}>{n.body}</Text>
                    </View>
                    {n.unread ? <View style={styles.dot} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : (
            <View style={styles.empty}>
              <View style={[styles.icon, { backgroundColor: color.surfaceSecondary }]}><Icons.notifications size={20} color={color.secondary} /></View>
              <Text variant="h6" align="center">{t("notif.empty")}</Text>
              <Text variant="caption" tone="textSecondary" align="center">{t("notif.emptyBody")}</Text>
            </View>
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  count: { position: "absolute", top: 2, right: 1, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: color.primary, alignItems: "center", justifyContent: "center" },
  countText: { fontSize: 12, lineHeight: 15, letterSpacing: 0, fontFamily: font.extrabold, color: color.primaryForeground },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: alpha(color.surfaceDark, 0.5) },
  popup: { position: "absolute", right: space[3], left: space[3], maxWidth: 400, marginLeft: "auto", backgroundColor: color.surface, borderRadius: radius.lg, overflow: "hidden", ...shadow.raised },
  head: { flexDirection: "row", alignItems: "center", paddingLeft: space[4], paddingRight: 6, paddingVertical: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.border },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12, paddingHorizontal: space[4], paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.border },
  icon: { width: 40, height: 40, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: color.primary, marginTop: 6 },
  empty: { alignItems: "center", gap: 6, paddingHorizontal: space[6], paddingVertical: space[7] },
});
