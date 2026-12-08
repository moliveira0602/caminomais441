import { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icons } from "@/components/icon";
import { getStage, haversine, pois, poisMeta, type PoiCategory } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { PoiRow } from "@/components/poi";
import { Badge, EmptyState, Notice, SectionTitle, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { usePilgrim } from "@/store/pilgrim";
import { color, MAX_CONTENT_WIDTH, radius, shadow, space } from "@/theme";

/** Categorias. `categories` liga a dados OSM; sem categorias = sem dados verificados ainda (parceiros). */
export const SERVICE_CATEGORIES: { id: string; label: string; icon: (c: string) => React.ReactNode; tint: string; categories?: PoiCategory[] }[] = [
  { id: "restaurants", label: "services.restaurants", icon: (c) => <Icons.restaurant size={28} color={c} />, tint: "#D97706", categories: ["restaurant"] },
  { id: "local", label: "services.local", icon: (c) => <Icons.partner size={28} color={c} />, tint: "#0E8C7E", categories: ["supermarket"] },
  { id: "baggage", label: "services.baggage", icon: (c) => <Icons.backpack size={28} color={c} />, tint: color.blue600 },
  { id: "health", label: "services.health", icon: (c) => <Icons.pharmacy size={28} color={c} />, tint: color.success, categories: ["pharmacy", "hospital"] },
  { id: "heritage", label: "services.heritage", icon: (c) => <Icons.heritage size={28} color={c} />, tint: "#B45309", categories: ["heritage"] },
  { id: "sos", label: "services.emergency", icon: (c) => <Icons.emergency size={28} color={c} />, tint: color.danger },
  { id: "water", label: "services.water", icon: (c) => <Icons.water size={28} color={c} />, tint: "#0891B2", categories: ["water"] },
  { id: "churches", label: "services.churches", icon: (c) => <Icons.church size={28} color={c} />, tint: "#6B4F00", categories: ["church"] },
  { id: "supermarkets", label: "services.supermarkets", icon: (c) => <Icons.supermarket size={28} color={c} />, tint: "#7C3AED", categories: ["supermarket"] },
  { id: "taxi", label: "services.taxi", icon: (c) => <Icons.car size={28} color={c} />, tint: color.navy900 },
  { id: "transport", label: "services.transport", icon: (c) => <Icons.train size={28} color={c} />, tint: color.navy900 },
  { id: "laundry", label: "services.laundry", icon: (c) => <Icons.laundry size={28} color={c} />, tint: color.navy900 },
  { id: "bikes", label: "services.bikes", icon: (c) => <Icons.bike size={28} color={c} />, tint: color.navy900 },
  { id: "gear", label: "services.gear", icon: (c) => <Icons.shop size={28} color={c} />, tint: color.navy900 },
];

export function ServicesScreen() {
  const { t } = useT();
  return (
    <Page>
      <AppHeader title={t("services.title")} />
      <Screen contentStyle={{ padding: space[3] }}>
        <View style={styles.grid}>
          {SERVICE_CATEGORIES.map((c) => {
            const count = c.categories ? pois.filter((p) => c.categories!.includes(p.category)).length : 0;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={t(c.label)}
                onPress={() => (c.id === "sos" ? router.push("/sos") : router.push(`/servicos/${c.id}`))}
                style={({ pressed }) => [styles.tile, c.id === "sos" && { backgroundColor: color.dangerBg }, pressed && { transform: [{ scale: 0.97 }] }]}
              >
                {c.id === "sos" ? (
                  <View style={styles.sos}><Text variant="label" tone="white" style={{ fontFamily: "Inter_800ExtraBold" }}>SOS</Text></View>
                ) : (
                  c.icon(c.tint)
                )}
                <Text variant="h6" tone="navy900" align="center" style={{ marginTop: 8 }} numberOfLines={2}>{t(c.label)}</Text>
                {c.categories ? <Text variant="micro" tone="muted" style={{ marginTop: 2, fontSize: 10 }}>{count}</Text> : c.id !== "sos" ? <Text variant="micro" tone="neutral400" style={{ marginTop: 2, fontSize: 10 }}>{t("common.comingSoon")}</Text> : null}
              </Pressable>
            );
          })}
        </View>
        <Notice tone="neutral">{`${poisMeta.attribution} · ${poisMeta.license}${poisMeta.importedAt ? ` · ${t("common.updated")} ${poisMeta.importedAt}` : ""}`}</Notice>
      </Screen>
    </Page>
  );
}

export function ServiceCategoryScreen({ id }: { id: string }) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const cat = SERVICE_CATEGORIES.find((c) => c.id === id);
  const currentStage = usePilgrim((s) => s.journey.currentStage);
  const last = usePilgrim((s) => s.lastLocation);
  const stage = getStage(currentStage)!;
  const fresh = last && Date.now() - last.at < 60 * 60 * 1000;

  const items = useMemo(() => {
    if (!cat?.categories) return [];
    const list = pois.filter((p) => cat.categories!.includes(p.category));
    if (fresh) {
      return list.map((p) => ({ p, d: Math.round(haversine([last!.lon, last!.lat], [p.lon, p.lat])) })).filter((x) => x.d < 15000).sort((a, b) => a.d - b.d).slice(0, 80);
    }
    return list.filter((p) => p.routeKm >= stage.startKm - 0.5 && p.routeKm <= stage.endKm + 0.5).sort((a, b) => a.routeKm - b.routeKm).map((p) => ({ p, d: undefined as number | undefined }));
  }, [cat, fresh, last, stage]);

  if (!cat) return <Page><AppHeader title={t("services.title")} /><EmptyState title={t("common.unknown")} /></Page>;

  return (
    <Page>
      <AppHeader title={t(cat.label)} />
      <FlatList
        data={items}
        keyExtractor={(x) => x.p.id}
        renderItem={({ item }) => <PoiRow poi={item.p} distanceM={item.d} />}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" }}
        ListHeaderComponent={
          <View style={{ padding: space[4], paddingBottom: space[2], gap: 8 }}>
            <SectionTitle title={fresh ? t("services.nearYou") : t("services.alongStage", { n: stage.number })} action={<Badge label={t("services.count", { n: items.length })} tone="blue" />} style={{ marginBottom: 0 }} />
            {id === "water" ? <Notice tone="warning">{t("services.potable")}</Notice> : null}
          </View>
        }
        ListEmptyComponent={
          cat.categories ? <EmptyState title={t("assistant.none")} /> : (
            <EmptyState title={t("common.comingSoon")} body={t("services.noData")} />
          )
        }
        initialNumToRender={14}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10, marginBottom: space[4] },
  tile: { width: "48.6%", minHeight: 112, backgroundColor: "#fff", borderRadius: radius.md, alignItems: "center", justifyContent: "center", padding: 12, ...shadow.card },
  sos: { backgroundColor: color.danger, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 5 },
});
