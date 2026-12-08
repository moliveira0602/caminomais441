import { Linking, Platform, View } from "react-native";
import { Icons } from "@/components/icon";
import { getPoi, getStage, route } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { formatDistanceM, PoiIcon, poiTitle } from "@/components/poi";
import { POI_COLORS } from "@/components/map/map-script";
import { Badge, Button, Card, Divider, EmptyState, IconButton, ListRow, Notice, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { usePilgrim } from "@/store/pilgrim";
import { color, space } from "@/theme";

export function PoiDetail({ id }: { id: string }) {
  const { t, intl } = useT();
  const poi = getPoi(id);
  const favorites = usePilgrim((s) => s.favorites);
  const toggleFavorite = usePilgrim((s) => s.toggleFavorite);
  if (!poi) return <Page><AppHeader title={t("common.unknown")} /><EmptyState title={t("common.unknown")} /></Page>;

  const stage = route.stages.find((s) => poi.routeKm >= s.startKm && poi.routeKm <= s.endKm) ?? getStage(1)!;
  const fav = favorites.includes(poi.id);
  const directions = () => {
    const q = `${poi.lat},${poi.lon}`;
    const url = Platform.select({
      ios: `http://maps.apple.com/?daddr=${q}&dirflg=w`,
      android: `google.navigation:q=${q}&mode=w`,
      default: `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=%3B${poi.lat}%2C${poi.lon}`,
    });
    Linking.openURL(url!).catch(() => Linking.openURL(`https://www.openstreetmap.org/?mlat=${poi.lat}&mlon=${poi.lon}#map=17/${poi.lat}/${poi.lon}`));
  };
  const typeLabel = poi.category === "accommodation" ? t(`lodging.${poi.subtype ?? "other"}`) : poi.subtype ?? "";

  return (
    <Page>
      <AppHeader
        title={poiTitle(poi, t)}
        right={
          <IconButton label="Favorito" tone="inverse" onPress={() => toggleFavorite(poi.id)}>
            <Icons.favorite size={20} color="#fff" weight={fav ? "fill" : "bold"} />
          </IconButton>
        }
      />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
          <View style={{ width: 56, height: 56, borderRadius: 14, backgroundColor: `${POI_COLORS[poi.category]}16`, alignItems: "center", justifyContent: "center" }}>
            <PoiIcon category={poi.category} size={28} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="h2" tone="navy900" accessibilityRole="header">{poiTitle(poi, t)}</Text>
            <Text variant="bodySm" tone="muted" style={{ textTransform: poi.category === "accommodation" ? "none" : "capitalize" }}>{typeLabel}</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
          <Badge label={t("common.community")} tone="neutral" icon={<Icons.safety size={12} color={color.inkSoft} />} />
          <Badge label={`${t("common.stage")} ${stage.number}`} tone="blue" />
          <Badge label={`km ${poi.routeKm.toLocaleString(intl)}`} tone="shell" />
        </View>

        <Card padded={false}>
          <ListRow icon={<Icons.pin size={20} color={color.blue600} />} title={poi.address ?? `${poi.lat.toFixed(5)}, ${poi.lon.toFixed(5)}`} subtitle={t("accommodations.fromRoute", { km: formatDistanceM(poi.distanceToRouteM, intl) })} />
          <Divider inset={68} />
          <ListRow icon={<Icons.time size={20} color={color.blue600} />} title={poi.openingHours ?? t("services.hoursUnknown")} subtitle={t("services.hours")} />
          {poi.phone ? (<><Divider inset={68} /><ListRow icon={<Icons.call size={20} color={color.blue600} />} title={poi.phone} subtitle={t("common.call")} onPress={() => Linking.openURL(`tel:${poi.phone!.replace(/[^\d+]/g, "")}`)} /></>) : null}
          {poi.website ? (<><Divider inset={68} /><ListRow icon={<Icons.globe size={20} color={color.blue600} />} title={poi.website.replace(/^https?:\/\//, "").replace(/\/$/, "")} subtitle={t("common.website")} onPress={() => Linking.openURL(poi.website!.startsWith("http") ? poi.website! : `https://${poi.website}`)} /></>) : null}
          {poi.wheelchair ? (<><Divider inset={68} /><ListRow icon={<Icons.accessibility size={20} color={color.blue600} />} title={poi.wheelchair === "yes" ? "✓" : poi.wheelchair === "limited" ? "~" : "✕"} subtitle="Acessibilidade (OSM wheelchair)" /></>) : null}
        </Card>

        <Button label={t("common.directions")} icon={<Icons.navigate size={18} color="#fff" />} onPress={directions} block size="lg" />

        {poi.category === "accommodation" ? (
          <Card style={{ gap: 10 }}>
            <Text variant="h5" tone="navy900">{t("accommodations.priceUnknown")}</Text>
            <Text variant="caption" tone="muted">{t("accommodations.availabilityUnknown")} · {t("accommodations.noReviews")}</Text>
            {poi.website ? <Button label={t("accommodations.bookingExternal")} variant="outline" icon={<Icons.external size={18} color={color.blue600} />} onPress={() => Linking.openURL(poi.website!.startsWith("http") ? poi.website! : `https://${poi.website}`)} block /> : null}
            {poi.phone ? <Button label={`${t("common.call")} · ${poi.phone}`} variant="secondary" icon={<Icons.call size={18} color={color.blue700} />} onPress={() => Linking.openURL(`tel:${poi.phone!.replace(/[^\d+]/g, "")}`)} block /> : null}
            <Notice>{t("accommodations.bookingNotAvailable")}</Notice>
          </Card>
        ) : null}

        {poi.category === "water" ? <Notice tone="warning">{t("services.potable")}</Notice> : null}

        <Notice tone="neutral">
          <Text variant="caption" tone="inkSoft">{t("common.source")}: {poi.source} · {t("common.license")}: {poi.license} · {t("common.updated")}: {poi.updatedAt}</Text>
          <Text variant="caption" tone="blue600" style={{ marginTop: 4, textDecorationLine: "underline" }} onPress={() => Linking.openURL(poi.osmUrl)}>{t("services.openInOsm")}</Text>
          <Text variant="caption" tone="muted" style={{ marginTop: 6 }}>{t("accommodations.claim")}</Text>
        </Notice>
      </Screen>
    </Page>
  );
}
