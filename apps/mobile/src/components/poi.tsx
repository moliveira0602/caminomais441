import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import type { Poi, PoiCategory } from "@camino/data";
import { Text } from "./ui";
import { useT } from "@/i18n";
import { color } from "@/theme";
import { POI_COLORS } from "./map/map-script";

export function PoiIcon({ category, size = 20, color: c }: { category: PoiCategory; size?: number; color?: string }) {
  const p = { size, color: c ?? POI_COLORS[category] ?? color.navy900 };
  switch (category) {
    case "accommodation": return <Icons.accommodation {...p} />;
    case "water": return <Icons.water {...p} />;
    case "pharmacy": return <Icons.pharmacy {...p} />;
    case "hospital": return <Icons.hospital {...p} />;
    case "church": return <Icons.church {...p} />;
    case "restaurant": return <Icons.restaurant {...p} />;
    case "supermarket": return <Icons.supermarket {...p} />;
    default: return <Icons.heritage {...p} />;
  }
}

export function formatDistanceM(m: number, intl = "pt-PT") {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toLocaleString(intl, { maximumFractionDigits: 1 })} km`;
}

export function poiTitle(p: Poi, t: (k: string) => string) {
  if (p.name) return p.name;
  if (p.category === "water") return t("services.water");
  return t("common.unknown");
}

export function poiSubtitle(p: Poi, t: (k: string, v?: Record<string, string | number>) => string, intl: string, distanceM?: number) {
  const type = p.category === "accommodation" && p.subtype ? t(`lodging.${p.subtype}`) : null;
  const parts = [
    type,
    distanceM != null ? formatDistanceM(distanceM, intl) : t("accommodations.fromRoute", { km: formatDistanceM(p.distanceToRouteM, intl) }),
    `km ${p.routeKm.toLocaleString(intl)}`,
  ].filter(Boolean);
  return parts.join(" · ");
}

export function PoiRow({ poi, distanceM }: { poi: Poi; distanceM?: number }) {
  const { t, intl } = useT();
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(`/poi/${poi.id}`)} style={({ pressed }) => [styles.row, pressed && { backgroundColor: "#F6F8FB" }]}>
      <View style={[styles.icon, { backgroundColor: `${POI_COLORS[poi.category]}14` }]}><PoiIcon category={poi.category} size={19} /></View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="h6" tone="navy900" numberOfLines={1}>{poiTitle(poi, t)}</Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>{poiSubtitle(poi, t, intl, distanceM)}</Text>
      </View>
      <Icons.chevronRight size={18} color={color.neutral400} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 10, minHeight: 58, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.line },
  icon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
