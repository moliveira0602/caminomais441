import { Linking, View } from "react-native";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import { getPoi, getStage, route } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { formatDistanceM, PoiIcon, poiTitle, poiType } from "@/components/poi";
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
  const directions = () => router.push(`/navegar/${poi.id}`);
  const typeLabel = poi.category === "accommodation" ? t(`lodging.${poi.subtype ?? "other"}`) : poiType(poi, t) ?? poi.subtype ?? "";

  return (
    <Page>
      <AppHeader
        title={poiTitle(poi, t)}
        right={
          <IconButton label="Favorito" tone="inverse" onPress={() => toggleFavorite(poi.id)}>
            <Icons.favorite size={20} color={color.white} weight={fav ? "fill" : "bold"} />
          </IconButton>
        }
      />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
          <View style={{ width: 56, height: 56, borderRadius: 14, backgroundColor: `${POI_COLORS[poi.category]}16`, alignItems: "center", justifyContent: "center" }}>
            <PoiIcon category={poi.category} size={28} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="h2" tone="textPrimary" accessibilityRole="header">{poiTitle(poi, t)}</Text>
            <Text variant="bodySm" tone="textSecondary" style={{ textTransform: poi.category === "accommodation" ? "none" : "capitalize" }}>{typeLabel}</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
          <Badge label={t("common.community")} tone="neutral" icon={<Icons.safety size={12} color={color.textPrimary} />} />
          <Badge label={`${t("common.stage")} ${stage.number}`} tone="brand" />
          <Badge label={`km ${poi.routeKm.toLocaleString(intl)}`} tone="shell" />
        </View>

        <Card padded={false}>
          <ListRow icon={<Icons.pin size={20} color={color.secondary} />} title={poi.address ?? `${poi.lat.toFixed(5)}, ${poi.lon.toFixed(5)}`} subtitle={t("accommodations.fromRoute", { km: formatDistanceM(poi.distanceToRouteM, intl) })} />
          <Divider inset={68} />
          <ListRow icon={<Icons.time size={20} color={color.secondary} />} title={poi.openingHours ?? t("services.hoursUnknown")} subtitle={t("services.hours")} />
          {poi.phone ? (<><Divider inset={68} /><ListRow icon={<Icons.call size={20} color={color.secondary} />} title={poi.phone} subtitle={t("common.call")} onPress={() => Linking.openURL(`tel:${poi.phone!.replace(/[^\d+]/g, "")}`)} /></>) : null}
          {poi.website ? (<><Divider inset={68} /><ListRow icon={<Icons.globe size={20} color={color.secondary} />} title={poi.website.replace(/^https?:\/\//, "").replace(/\/$/, "")} subtitle={t("common.website")} onPress={() => Linking.openURL(poi.website!.startsWith("http") ? poi.website! : `https://${poi.website}`)} /></>) : null}
          {poi.wheelchair ? (<><Divider inset={68} /><ListRow icon={<Icons.accessibility size={20} color={color.secondary} />} title={poi.wheelchair === "yes" ? "✓" : poi.wheelchair === "limited" ? "~" : "✕"} subtitle="Acessibilidade para cadeira de rodas" /></>) : null}
        </Card>

        <Button label={t("common.directions")} icon={<Icons.navigate size={18} color={color.primaryForeground} />} onPress={directions} block size="lg" />

        {poi.category === "accommodation" ? (
          <Card style={{ gap: 10 }}>
            <Text variant="h5" tone="textPrimary">{t("accommodations.priceUnknown")}</Text>
            <Text variant="caption" tone="textSecondary">{t("accommodations.availabilityUnknown")} · {t("accommodations.noReviews")}</Text>
            {poi.website ? <Button label={t("accommodations.bookingExternal")} variant="outline" icon={<Icons.external size={18} color={color.secondary} />} onPress={() => Linking.openURL(poi.website!.startsWith("http") ? poi.website! : `https://${poi.website}`)} block /> : null}
            {poi.phone ? <Button label={`${t("common.call")} · ${poi.phone}`} variant="secondary" icon={<Icons.call size={18} color={color.secondaryStrong} />} onPress={() => Linking.openURL(`tel:${poi.phone!.replace(/[^\d+]/g, "")}`)} block /> : null}
            <Notice>{t("accommodations.bookingNotAvailable")}</Notice>
          </Card>
        ) : null}

        {poi.category === "water" ? <Notice tone="warning">{t("services.potable")}</Notice> : null}

        <Notice tone="neutral">
          <Text variant="caption" tone="textPrimary">{t("common.updated")}: {poi.updatedAt}</Text>
          <Text variant="caption" tone="textSecondary" style={{ marginTop: 6 }}>{t("accommodations.claim")}</Text>
        </Notice>
      </Screen>
    </Page>
  );
}
