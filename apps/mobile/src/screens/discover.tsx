import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { router, type Href } from "expo-router";
import { Icons } from "@/components/icon";
import { ROUTE_CATALOG, formatKm, loadRoute, nearestOnRoute, type RouteAccess, type RouteId } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { GpsNotice } from "@/components/gps-notice";
import { formatDistanceM } from "@/components/poi";
import { Badge, Button, Card, Divider, Field, ListRow, Notice, SectionTitle, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useLocation } from "@/hooks/use-location";
import { FAR_M } from "@/hooks/use-directions";
import { usePilgrim } from "@/store/pilgrim";
import { reversePlace, searchPlaces, type Place } from "@/utils/geocode";
import { color, radius, space } from "@/theme";

type Origin = { name: string; lon: number; lat: number };
type Item = { id: RouteId; name: string; from?: string; to?: string; access: RouteAccess };

/** Sobre o traçado ou a menos disto: já está no Caminho. */
const ON_ROUTE_M = 300;
const COMPOSTELA_KM = 100;

export function DiscoverScreen() {
  const { t, intl } = useT();
  const selectRoute = usePilgrim((s) => s.selectRoute);
  const current = usePilgrim((s) => s.profile.routeId);

  const loc = useLocation({ watch: false });
  const [wantGps, setWantGps] = useState(false);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [found, setFound] = useState<{ origin: Origin; list: Item[] } | null>(null);

  // Calcula, para cada Caminho disponível, o ponto do traçado mais perto da origem.
  useEffect(() => {
    if (!origin) return;
    let alive = true;
    void (async () => {
      const available = ROUTE_CATALOG.filter((r) => r.status === "available");
      const loaded = await Promise.all(available.map(async (r) => ({ r, bundle: await loadRoute(r.id).catch(() => null) })));
      const list: Item[] = loaded
        .filter((x) => x.bundle)
        .map(({ r, bundle }) => ({ id: r.id, name: r.name, from: r.from, to: r.to, access: nearestOnRoute(bundle!.route, [origin.lon, origin.lat]) }))
        .sort((a, b) => a.access.distanceM - b.access.distanceM);
      if (alive) setFound({ origin, list });
    })();
    return () => { alive = false; };
  }, [origin]);
  const items = found && found.origin === origin ? found.list : null;

  /** A posição pedida pelo botão passa a ser a origem (e tenta dar-lhe nome). */
  const locateMe = async () => {
    setResults(null); setWantGps(true);
    const pos = await loc.request();
    setWantGps(false);
    if (!pos) return;
    const { lon, lat } = pos;
    setOrigin({ name: t("discover.here"), lon, lat });
    const p = await reversePlace(lat, lon);
    if (p) setOrigin((o) => (o && o.lat === lat && o.lon === lon ? { ...o, name: p.name } : o));
  };

  const doSearch = useCallback(async () => {
    setSearching(true); setSearchError(false); setResults(null);
    try { setResults(await searchPlaces(query)); }
    catch { setSearchError(true); }
    finally { setSearching(false); }
  }, [query]);

  const choose = (id: RouteId) => { void selectRoute(id).then(() => router.back()); };
  const howTo = (it: Item) => {
    const q = `lat=${it.access.point[1].toFixed(5)}&lon=${it.access.point[0].toFixed(5)}&name=${encodeURIComponent(it.access.townName)}`;
    router.push(`/navegar/ponto?${q}` as Href);
  };

  const nearest = items?.[0];
  const allFar = !!nearest && nearest.access.distanceM > FAR_M;

  return (
    <Page>
      <AppHeader title={t("discover.title")} />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        {!origin ? (
          <>
            <Text variant="body" tone="textPrimary">{t("discover.intro")}</Text>
            <Card style={{ gap: 12 }}>
              <Button label={wantGps ? t("discover.locating") : t("discover.useGps")} icon={<Icons.locate size={18} color={color.primaryForeground} />} onPress={() => { void locateMe(); }} loading={wantGps} block />
              {loc.issue ? <GpsNotice issue={loc.issue} onRetry={() => { void locateMe(); }} /> : null}
              <View style={styles.or}><Divider /><Text variant="caption" tone="textSecondary" style={styles.orText}>{t("discover.orType")}</Text></View>
              <Field value={query} onChangeText={setQuery} placeholder={t("discover.placeholder")} returnKeyType="search" onSubmitEditing={() => { void doSearch(); }} autoCapitalize="words" accessibilityLabel={t("discover.search")} />
              <Button label={t("discover.search")} variant="secondary" icon={<Icons.search size={18} color={color.secondaryStrong} />} onPress={() => { void doSearch(); }} loading={searching} disabled={query.trim().length < 2} block />
              {searchError ? <Notice tone="warning">{t("discover.searchError")}</Notice> : null}
              {results && results.length === 0 ? <Notice tone="neutral">{t("discover.noResults")}</Notice> : null}
            </Card>
            {results && results.length > 0 ? (
              <Card padded={false}>
                {results.map((p, i) => (
                  <View key={`${p.name}-${p.lon}-${p.lat}`}>
                    {i ? <Divider /> : null}
                    <ListRow icon={<Icons.pin size={20} color={color.secondary} />} title={p.name} subtitle={p.subtitle || undefined} onPress={() => { setOrigin({ name: p.name, lon: p.lon, lat: p.lat }); setResults(null); }} />
                  </View>
                ))}
              </Card>
            ) : null}
          </>
        ) : (
          <>
            <Card style={styles.originCard}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="caption" tone="textSecondary">{t("discover.startingFrom")}</Text>
                <Text variant="h5" tone="textPrimary" numberOfLines={2}>{origin.name}</Text>
              </View>
              <Button label={t("discover.change")} size="sm" variant="outline" onPress={() => { setOrigin(null); setQuery(""); }} />
            </Card>

            {!items ? (
              <View style={styles.loading}><ActivityIndicator color={color.secondary} /><Text variant="bodySm" tone="textSecondary">{t("discover.calculating")}</Text></View>
            ) : (
              <>
                {allFar && nearest ? (
                  <Notice tone="warning">
                    <Text variant="label" tone="textPrimary">{t("discover.farTitle")}</Text>
                    <Text variant="caption" tone="textPrimary" style={{ marginTop: 4, lineHeight: 17 }}>{t("discover.farBody", { dist: formatDistanceM(nearest.access.distanceM, intl) })}</Text>
                  </Notice>
                ) : null}
                <SectionTitle title={t("discover.results")} />
                {items.map((it, i) => <RouteCard key={it.id} item={it} best={i === 0} chosen={current === it.id} onChoose={() => choose(it.id)} onHowTo={() => howTo(it)} />)}
              </>
            )}
          </>
        )}

        <Text variant="caption" tone="textSecondary">{t("discover.soon")}</Text>
        <Text variant="micro" tone="textSecondary" style={{ textTransform: "none" }}>{t("discover.privacy")}</Text>
      </Screen>
    </Page>
  );
}

function RouteCard({ item, best, chosen, onChoose, onHowTo }: { item: Item; best: boolean; chosen: boolean; onChoose: () => void; onHowTo: () => void }) {
  const { t, intl } = useT();
  const a = item.access;
  const onRoute = a.distanceM <= ON_ROUTE_M;
  const far = a.distanceM > FAR_M;
  return (
    <Card style={[{ gap: 10 }, best && styles.bestCard]}>
      <View style={styles.cardTop}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="h5" tone="textPrimary">{item.name}</Text>
          {item.from ? <Text variant="caption" tone="textSecondary">{item.from} → {item.to}</Text> : null}
        </View>
        {best ? <Badge label={t("discover.best")} tone="success" /> : null}
      </View>

      <View style={{ gap: 6 }}>
        <Line icon={<Icons.pin size={16} color={color.secondary} />}>
          {onRoute ? t("discover.onRoute") : t("discover.awayFrom", { dist: formatDistanceM(a.distanceM, intl), town: a.townName })}
        </Line>
        {!far ? <Line icon={<Icons.route size={16} color={color.secondary} />}>{t("discover.enterAt", { town: a.townName, km: Math.round(a.routeKm) })}</Line> : null}
        <Line icon={<Icons.walk size={16} color={color.secondary} />}>{t("discover.toSantiago", { km: formatKm(a.remainingKm, intl) })}</Line>
        <Text variant="caption" tone="textSecondary">{a.remainingKm >= COMPOSTELA_KM ? t("discover.compostelaOk") : t("discover.compostelaShort")}</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        {chosen
          ? <Badge label={t("discover.chosen")} tone="success" icon={<Icons.done size={14} color={color.success} weight="fill" />} />
          : <Button label={t("discover.choose")} variant={best ? "primary" : "secondary"} onPress={onChoose} style={{ flex: 1 }} />}
        {!onRoute ? <Button label={t("discover.howTo")} variant="outline" icon={<Icons.navigate size={16} color={color.secondary} />} onPress={onHowTo} style={chosen ? { flex: 1 } : undefined} /> : null}
      </View>
    </Card>
  );
}

function Line({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      {icon}
      <Text variant="bodySm" tone="textPrimary" style={{ flex: 1 }}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  or: { alignItems: "center", justifyContent: "center", marginVertical: 2 },
  orText: { position: "absolute", backgroundColor: color.white, paddingHorizontal: 10 },
  originCard: { flexDirection: "row", alignItems: "center", gap: 12 },
  loading: { flexDirection: "row", alignItems: "center", gap: 10, justifyContent: "center", paddingVertical: 28 },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  bestCard: { borderWidth: 2, borderColor: color.success, borderRadius: radius.lg },
});
