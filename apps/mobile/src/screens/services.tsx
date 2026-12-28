import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icons } from "@/components/icon";
import { getStage, haversine, pois, poisMeta, type Poi } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { PoiRow, poiTitle, poiType } from "@/components/poi";
import { Badge, Button, Card, EmptyState, Field, Notice, SectionTitle, Segmented, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useNow } from "@/hooks/use-now";
import { usePilgrim } from "@/store/pilgrim";
import { categoryColor, color, MAX_CONTENT_WIDTH, radius, shadow, space } from "@/theme";

type Cat = {
  id: string;
  label: string;
  icon: (c: string) => React.ReactNode;
  tint: string;
  /** Quais pontos entram na categoria. Sem `match` e sem `guide` = ecrã especial (SOS). */
  match?: (p: Poi) => boolean;
  /** Sem dados de empresas verificados: mostra um guia em vez de uma lista. */
  guide?: boolean;
};

const isShopLocal = (p: Poi) => p.category === "local" || (p.category === "supermarket" && p.subtype === "convenience");

/** Cada categoria usa dados reais (OpenStreetMap, ODbL) da rota ativa; nada é inventado. */
export const SERVICE_CATEGORIES: Cat[] = [
  { id: "restaurants", label: "services.restaurants", icon: (c) => <Icons.restaurant size={28} color={c} />, tint: categoryColor.restaurant, match: (p) => p.category === "restaurant" },
  { id: "local", label: "services.local", icon: (c) => <Icons.partner size={28} color={c} />, tint: categoryColor.local, match: isShopLocal },
  { id: "baggage", label: "services.baggage", icon: (c) => <Icons.backpack size={28} color={c} />, tint: color.secondary, guide: true },
  { id: "health", label: "services.health", icon: (c) => <Icons.pharmacy size={28} color={c} />, tint: color.success, match: (p) => p.category === "pharmacy" || p.category === "hospital" },
  { id: "heritage", label: "services.heritage", icon: (c) => <Icons.heritage size={28} color={c} />, tint: categoryColor.heritage, match: (p) => p.category === "heritage" },
  { id: "sos", label: "services.emergency", icon: (c) => <Icons.emergency size={28} color={c} />, tint: color.danger },
  { id: "water", label: "services.water", icon: (c) => <Icons.water size={28} color={c} />, tint: categoryColor.water, match: (p) => p.category === "water" },
  { id: "churches", label: "services.churches", icon: (c) => <Icons.church size={28} color={c} />, tint: categoryColor.church, match: (p) => p.category === "church" },
  { id: "supermarkets", label: "services.supermarkets", icon: (c) => <Icons.supermarket size={28} color={c} />, tint: categoryColor.supermarket, match: (p) => p.category === "supermarket" && p.subtype !== "convenience" },
  { id: "taxi", label: "services.taxi", icon: (c) => <Icons.car size={28} color={c} />, tint: categoryColor.taxi, match: (p) => p.category === "taxi" },
  { id: "transport", label: "services.transport", icon: (c) => <Icons.train size={28} color={c} />, tint: categoryColor.transport, match: (p) => p.category === "transport" },
  { id: "laundry", label: "services.laundry", icon: (c) => <Icons.laundry size={28} color={c} />, tint: categoryColor.laundry, match: (p) => p.category === "laundry" },
  { id: "bikes", label: "services.bikes", icon: (c) => <Icons.bike size={28} color={c} />, tint: categoryColor.bike, match: (p) => p.category === "bike" },
  { id: "gear", label: "services.gear", icon: (c) => <Icons.shop size={28} color={c} />, tint: categoryColor.gear, match: (p) => p.category === "gear" },
];

export function ServicesScreen() {
  const { t } = useT();
  return (
    <Page>
      <AppHeader title={t("services.title")} />
      <Screen contentStyle={{ padding: space[3] }}>
        <View style={styles.grid}>
          {SERVICE_CATEGORIES.map((c) => {
            const count = c.match ? pois.filter(c.match).length : 0;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={c.match ? `${t(c.label)}, ${count}` : t(c.label)}
                onPress={() => (c.id === "sos" ? router.push("/sos") : router.push(`/servicos/${c.id}`))}
                style={({ pressed }) => [styles.tile, c.id === "sos" && { backgroundColor: color.dangerBg }, pressed && { transform: [{ scale: 0.97 }] }]}
              >
                {c.id === "sos" ? (
                  <View style={styles.sos}><Text variant="label" tone="white" style={{ fontFamily: "AtkinsonHyperlegibleNext_800ExtraBold" }}>SOS</Text></View>
                ) : (
                  c.icon(c.tint)
                )}
                <Text variant="h6" tone="textPrimary" align="center" style={{ marginTop: 8 }} numberOfLines={2}>{t(c.label)}</Text>
                {c.match ? (
                  <Text variant="micro" tone={count ? "textSecondary" : "textPlaceholder"} style={{ marginTop: 2 }}>{count || "—"}</Text>
                ) : c.guide ? (
                  <Text variant="micro" tone="textSecondary" style={{ marginTop: 2 }}>{t("services.guide")}</Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
        <Notice tone="neutral">{`${poisMeta.attribution} · ${poisMeta.license}${poisMeta.importedAt ? ` · ${t("common.updated")} ${poisMeta.importedAt}` : ""}`}</Notice>
      </Screen>
    </Page>
  );
}

type Scope = "near" | "stage" | "route";
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function ServiceCategoryScreen({ id }: { id: string }) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const cat = SERVICE_CATEGORIES.find((c) => c.id === id);
  const currentStage = usePilgrim((s) => s.journey.currentStage);
  const last = usePilgrim((s) => s.lastLocation);
  const now = useNow();
  const stage = getStage(currentStage)!;
  const fresh = !!last && now - last.at < 60 * 60 * 1000;
  const [scope, setScope] = useState<Scope>(fresh ? "near" : "stage");
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    if (!cat?.match) return [];
    const q = norm(query.trim());
    const withDist = (p: Poi) => (fresh ? Math.round(haversine([last!.lon, last!.lat], [p.lon, p.lat])) : undefined);
    let list = pois.filter(cat.match).map((p) => ({ p, d: withDist(p) }));
    if (q) list = list.filter(({ p }) => norm(`${p.name ?? ""} ${p.address ?? ""} ${poiType(p, t) ?? ""}`).includes(q));
    if (scope === "near") return fresh ? list.filter((x) => x.d! < 15000).sort((a, b) => a.d! - b.d!).slice(0, 120) : [];
    if (scope === "stage") return list.filter(({ p }) => p.routeKm >= stage.startKm - 0.5 && p.routeKm <= stage.endKm + 0.5).sort((a, b) => a.p.routeKm - b.p.routeKm);
    return list.sort((a, b) => a.p.routeKm - b.p.routeKm);
  }, [cat, scope, fresh, last, stage, query, t]);

  if (!cat) return <Page><AppHeader title={t("services.title")} /><EmptyState title={t("common.unknown")} /></Page>;
  if (cat.guide) return <BaggageGuide title={t(cat.label)} />;

  const hasCalls = id === "taxi" || id === "health" || id === "laundry" || id === "bikes" || id === "gear";

  return (
    <Page>
      <AppHeader title={t(cat.label)} />
      <FlatList
        data={items}
        keyExtractor={(x) => x.p.id}
        renderItem={({ item }) => <PoiRow poi={item.p} distanceM={item.d} showCall={hasCalls} />}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ padding: space[4], paddingBottom: space[2], gap: 12 }}>
            <Segmented<Scope>
              label={t("services.title")}
              value={scope}
              onChange={setScope}
              tabs={[
                { value: "near", label: t("services.scopeNear") },
                { value: "stage", label: t("services.scopeStage") },
                { value: "route", label: t("services.scopeRoute") },
              ]}
            />
            <Field value={query} onChangeText={setQuery} placeholder={t("services.search")} accessibilityLabel={t("services.search")} autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing" />
            <SectionTitle
              title={scope === "near" ? t("services.nearYou") : scope === "stage" ? t("services.alongStage", { n: stage.number }) : t("services.scopeRoute")}
              action={<Badge label={t("services.count", { n: items.length })} tone="brand" />}
              style={{ marginBottom: 0 }}
            />
            {id === "water" ? <Notice tone="warning">{t("services.potable")}</Notice> : null}
          </View>
        }
        ListEmptyComponent={
          scope === "near" && !fresh ? (
            <EmptyState title={t("services.nearYou")} body={t("services.needGps")} action={<Button label={t("services.scopeStage")} variant="secondary" size="sm" onPress={() => setScope("stage")} />} />
          ) : scope === "stage" ? (
            <EmptyState title={t("assistant.none")} body={t("services.emptyStage")} action={<Button label={t("services.scopeRoute")} variant="secondary" size="sm" onPress={() => setScope("route")} />} />
          ) : (
            <EmptyState title={t("assistant.none")} body={t("services.emptyRoute")} />
          )
        }
        initialNumToRender={14}
      />
    </Page>
  );
}

/** Transporte de mochilas: empresas privadas sem dados abertos verificados → guia prático em vez de uma lista inventada. */
function BaggageGuide({ title }: { title: string }) {
  const { t } = useT();
  const steps = ["baggageStep1", "baggageStep2", "baggageStep3", "baggageStep4"];
  return (
    <Page>
      <AppHeader title={title} />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Icons.backpack size={28} color={color.secondary} />
            <Text variant="h4" tone="textPrimary" style={{ flex: 1 }}>{t("services.baggageTitle")}</Text>
          </View>
          <Text variant="body" tone="textPrimary">{t("services.baggageIntro")}</Text>
        </Card>
        <Card style={{ gap: 14 }}>
          {steps.map((k, i) => (
            <View key={k} style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
              <View style={styles.step}><Text variant="label" tone="white">{i + 1}</Text></View>
              <Text variant="body" tone="textPrimary" style={{ flex: 1 }}>{t(`services.${k}`)}</Text>
            </View>
          ))}
        </Card>
        <Notice tone="warning">{t("services.baggageNote")}</Notice>
        <Button label={t("services.baggageCta")} icon={<Icons.accommodation size={18} color={color.primaryForeground} />} onPress={() => router.push("/alojamentos")} block size="lg" />
      </Screen>
    </Page>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10, marginBottom: space[4] },
  tile: { width: "48.6%", minHeight: 112, backgroundColor: color.white, borderRadius: radius.md, alignItems: "center", justifyContent: "center", padding: 12, ...shadow.card },
  sos: { backgroundColor: color.danger, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 5 },
  step: { width: 28, height: 28, borderRadius: 14, backgroundColor: color.secondary, alignItems: "center", justifyContent: "center" },
});
