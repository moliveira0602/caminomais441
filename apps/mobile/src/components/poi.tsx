import { Linking, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import type { Poi, PoiCategory } from "@camino/data";
import { IconButton, Text } from "./ui";
import { useT } from "@/i18n";
import { color } from "@/theme";
import { POI_COLORS } from "./map/map-script";

export function PoiIcon({ category, size = 20, color: c }: { category: PoiCategory; size?: number; color?: string }) {
  const p = { size, color: c ?? POI_COLORS[category] ?? color.textPrimary };
  switch (category) {
    case "accommodation": return <Icons.accommodation {...p} />;
    case "water": return <Icons.water {...p} />;
    case "pharmacy": return <Icons.pharmacy {...p} />;
    case "hospital": return <Icons.hospital {...p} />;
    case "church": return <Icons.church {...p} />;
    case "restaurant": return <Icons.restaurant {...p} />;
    case "supermarket": return <Icons.supermarket {...p} />;
    case "taxi": return <Icons.car {...p} />;
    case "transport": return <Icons.train {...p} />;
    case "laundry": return <Icons.laundry {...p} />;
    case "bike": return <Icons.bike {...p} />;
    case "gear": return <Icons.shop {...p} />;
    case "local": return <Icons.partner {...p} />;
    default: return <Icons.heritage {...p} />;
  }
}

export function formatDistanceM(m: number, intl = "pt-PT") {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toLocaleString(intl, { maximumFractionDigits: 1 })} km`;
}

type TFn = (k: string, v?: Record<string, string | number>) => string;

/** Tipo legível (Padaria, Estação de comboio, Albergue privado…); null se não houver tradução. */
export function poiType(p: Poi, t: TFn) {
  if (p.category === "accommodation") return p.subtype ? t(`lodging.${p.subtype}`) : null;
  if (!p.subtype) return null;
  const k = `services.type.${p.subtype}`;
  const v = t(k);
  return v === k ? null : v;
}

export function poiTitle(p: Poi, t: TFn) {
  if (p.name) return p.name;
  if (p.category === "water") return t("services.water");
  return poiType(p, t) ?? t("common.unknown");
}

export function poiSubtitle(p: Poi, t: TFn, intl: string, distanceM?: number) {
  const parts = [
    p.name ? poiType(p, t) : null,
    distanceM != null ? formatDistanceM(distanceM, intl) : t("accommodations.fromRoute", { km: formatDistanceM(p.distanceToRouteM, intl) }),
    `km ${p.routeKm.toLocaleString(intl)}`,
  ].filter(Boolean);
  return parts.join(" · ");
}

export function PoiRow({ poi, distanceM, showCall }: { poi: Poi; distanceM?: number; showCall?: boolean }) {
  const { t, intl } = useT();
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(`/poi/${poi.id}`)} style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surfaceMuted }]}>
      <View style={[styles.icon, { backgroundColor: `${POI_COLORS[poi.category]}14` }]}><PoiIcon category={poi.category} size={19} /></View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="h6" tone="textPrimary" numberOfLines={1}>{poiTitle(poi, t)}</Text>
        <Text variant="caption" tone="textSecondary" numberOfLines={1}>{poiSubtitle(poi, t, intl, distanceM)}</Text>
      </View>
      {showCall && poi.phone ? (
        <IconButton label={`${t("services.call")} · ${poiTitle(poi, t)}`} onPress={() => { void Linking.openURL(`tel:${poi.phone!.replace(/[^\d+]/g, "")}`); }}>
          <Icons.call size={20} color={color.secondary} />
        </IconButton>
      ) : null}
      <Icons.chevronRight size={18} color={color.textPlaceholder} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 10, minHeight: 58, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.border },
  icon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
