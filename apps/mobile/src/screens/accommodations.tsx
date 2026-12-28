import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icons } from "@/components/icon";
import { getStage, haversine, pois, poisMeta, type AccommodationType, type Poi } from "@camino/data";
import { AppHeader, Page } from "@/components/layout";
import { formatDistanceM } from "@/components/poi";
import { Badge, Chips, EmptyState, Notice, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useNow } from "@/hooks/use-now";
import { usePilgrim } from "@/store/pilgrim";
import { alpha, color, MAX_CONTENT_WIDTH, radius, shadow, space } from "@/theme";

type Scope = "stage" | "5" | "10" | "all";
const TYPES: ("any" | AccommodationType)[] = ["any", "albergue_public", "albergue_private", "hostel", "guest_house", "hotel", "local_lodging"];

export function AccommodationsScreen({ stageParam }: { stageParam?: number }) {
  const { t, intl } = useT();
  const insets = useSafeAreaInsets();
  const currentStage = usePilgrim((s) => s.journey.currentStage);
  const last = usePilgrim((s) => s.lastLocation);
  const now = useNow();
  const favorites = usePilgrim((s) => s.favorites);
  const toggleFavorite = usePilgrim((s) => s.toggleFavorite);
  const stage = getStage(stageParam ?? currentStage)!;
  const [scope, setScope] = useState<Scope>("stage");
  const [type, setType] = useState<"any" | AccommodationType>("any");

  // Referência para distâncias: posição do peregrino (se recente) ou o fim da etapa.
  const fresh = last && now - last.at < 60 * 60 * 1000;
  const ref: [number, number] = fresh ? [last!.lon, last!.lat] : stage.geometry.at(-1)!;

  const list = useMemo(() => {
    const acc = pois.filter((p) => p.category === "accommodation");
    const withD = acc.map((p) => ({ p, d: Math.round(haversine(ref, [p.lon, p.lat])) }));
    let out = withD;
    if (scope === "stage") out = withD.filter(({ p }) => p.routeKm >= stage.startKm && p.routeKm <= stage.endKm + 1 && p.distanceToRouteM <= 1500);
    if (scope === "5") out = withD.filter(({ d }) => d <= 5000);
    if (scope === "10") out = withD.filter(({ d }) => d <= 10000);
    if (type !== "any") out = out.filter(({ p }) => p.subtype === type);
    return out.sort((a, b) => (scope === "stage" || scope === "all" ? b.p.routeKm - a.p.routeKm : a.d - b.d));
  }, [scope, type, stage, ref[0], ref[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Page>
      <AppHeader title={t("accommodations.title")} />
      <FlatList
        data={list}
        keyExtractor={(x) => x.p.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" }}
        ListHeaderComponent={
          <View style={{ paddingTop: space[3], gap: 10 }}>
            <Chips<Scope>
              label={t("accommodations.filters")}
              value={scope}
              onChange={setScope}
              options={[{ value: "stage", label: t("accommodations.onStage") }, { value: "5", label: t("accommodations.within5") }, { value: "10", label: t("accommodations.within10") }, { value: "all", label: t("accommodations.all") }]}
            />
            <Chips<"any" | AccommodationType>
              label={t("accommodations.type")}
              value={type}
              onChange={setType}
              options={TYPES.map((x) => ({ value: x, label: x === "any" ? t("accommodations.type") + ": " + t("accommodations.all").toLowerCase() : t(`lodging.${x}`) }))}
            />
            <View style={{ paddingHorizontal: space[4], flexDirection: "row", justifyContent: "space-between" }}>
              <Text variant="caption" tone="textSecondary">{t("accommodations.count", { n: list.length })} · {scope === "stage" ? `${stage.fromName} → ${stage.toName}` : fresh ? t("services.nearYou") : stage.toName}</Text>
            </View>
          </View>
        }
        ListEmptyComponent={<EmptyState icon={<Icons.accommodation size={24} color={color.secondary} />} title={t("accommodations.empty")} body={poisMeta.count === 0 ? t("common.offlineBody") : undefined} />}
        renderItem={({ item }) => <AccommodationCard poi={item.p} distanceM={item.d} fav={favorites.includes(item.p.id)} onFav={() => toggleFavorite(item.p.id)} showDistanceFromYou={scope === "5" || scope === "10"} />}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListFooterComponent={<View style={{ padding: space[4] }}><Notice tone="neutral" icon={<Icons.info size={16} color={color.textSecondary} />}>{t("accommodations.dataNote")}</Notice></View>}
        style={{ flex: 1, backgroundColor: color.background }}
        initialNumToRender={10}
        windowSize={7}
      />
    </Page>
  );
}

function AccommodationCard({ poi, distanceM, fav, onFav, showDistanceFromYou }: { poi: Poi; distanceM: number; fav: boolean; onFav: () => void; showDistanceFromYou: boolean }) {
  const { t, intl } = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={poi.name ?? t("lodging.other")} onPress={() => router.push(`/poi/${poi.id}`)} style={({ pressed }) => [styles.card, pressed && { backgroundColor: color.surfaceMuted }]}>
      {/* Sem fotografia verificada: placeholder honesto em vez de imagem de banco */}
      <View style={styles.thumb} accessibilityLabel={t("accommodations.noPhoto")}>
        <Icons.accommodation size={24} color={alpha(color.white, 0.9)} />
        <Text variant="micro" style={{ color: alpha(color.white, 0.75), marginTop: 4, fontSize: 9 }}>{t("accommodations.noPhoto")}</Text>
      </View>
      <View style={{ flex: 1, minWidth: 0, paddingVertical: 2 }}>
        <Text variant="h6" tone="textPrimary" numberOfLines={2}>{poi.name}</Text>
        <Text variant="caption" tone="textSecondary" numberOfLines={1}>
          {t(`lodging.${poi.subtype ?? "other"}`)} · {showDistanceFromYou ? formatDistanceM(distanceM, intl) : t("accommodations.fromRoute", { km: formatDistanceM(poi.distanceToRouteM, intl) })}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
          <Text variant="caption" tone="textPrimary" style={{ fontFamily: "AtkinsonHyperlegibleNext_500Medium" }}>{t("accommodations.priceUnknown")}</Text>
          {poi.beds ? <Badge label={t("accommodations.beds", { n: poi.beds })} tone="brand" /> : null}
        </View>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Favorito" accessibilityState={{ selected: fav }} onPress={onFav} hitSlop={10} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Icons.favorite size={20} color={fav ? color.danger : color.textPrimary} weight={fav ? "fill" : "bold"} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", gap: 12, marginHorizontal: space[3], padding: 10, backgroundColor: color.white, borderRadius: radius.lg, ...shadow.card },
  thumb: { width: 84, height: 76, borderRadius: radius.sm, backgroundColor: color.surfaceDarkRaised, alignItems: "center", justifyContent: "center" },
});
