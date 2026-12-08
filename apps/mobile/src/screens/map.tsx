import { useMemo, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icons } from "@/components/icon";
import { difficulty, estimateMinutes, formatDuration, formatKm, pois as allPois, route, OFF_ROUTE_THRESHOLD_M, type LngLat, type PoiCategory } from "@camino/data";
import { AppHeader } from "@/components/layout";
import { CaminoMap } from "@/components/map/caminho-map";
import { POI_COLORS } from "@/components/map/map-script";
import { ElevationChart } from "@/components/elevation-chart";
import { Badge, Button, IconButton, Notice, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { useLocation } from "@/hooks/use-location";
import { usePilgrim } from "@/store/pilgrim";
import { prefetchStage } from "@/utils/offline";
import { color, radius, shadow, space, TAB_BAR_HEIGHT } from "@/theme";

const LAYERS: { key: PoiCategory; label: string }[] = [
  { key: "accommodation", label: "map.layerLodging" },
  { key: "water", label: "map.layerWater" },
  { key: "pharmacy", label: "map.layerPharmacy" },
  { key: "hospital", label: "map.layerHealth" },
  { key: "church", label: "map.layerChurch" },
  { key: "restaurant", label: "map.layerFood" },
  { key: "supermarket", label: "map.layerShop" },
  { key: "heritage", label: "map.layerHeritage" },
];

export function MapScreen() {
  const { t, intl } = useT();
  const insets = useSafeAreaInsets();
  const j = useJourney();
  const journey = usePilgrim((s) => s.journey);
  const pace = usePilgrim((s) => s.profile.pace);
  const offlineStages = usePilgrim((s) => s.offlineStages);
  const { startStage, pauseStage, resumeStage, finishStage, markOffline } = usePilgrim.getState();
  const [viewStage, setViewStage] = useState(journey.currentStage);
  const [layers, setLayers] = useState<PoiCategory[]>(["accommodation", "water"]);
  const [expanded, setExpanded] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [fitKey, setFitKey] = useState(0);
  const [downloading, setDownloading] = useState<number | null>(null);

  const walking = journey.status === "walking";
  const loc = useLocation({ watch: walking || journey.status === "resting", track: walking });
  const stage = route.stages.find((s) => s.number === viewStage) ?? route.stages[0];
  const isCurrent = stage.number === journey.currentStage;
  const minutes = estimateMinutes(stage.distanceKm, stage.ascentM, pace);
  const diff = difficulty(stage.distanceKm, stage.ascentM);

  const mapPois = useMemo(
    () => allPois.filter((p) => layers.includes(p.category) && p.routeKm >= stage.startKm - 2 && p.routeKm <= stage.endKm + 2 && p.distanceToRouteM < 2500).map((p) => ({ id: p.id, category: p.category, name: p.name, lon: p.lon, lat: p.lat })),
    [layers, stage],
  );
  const completedNums = useMemo(() => journey.completed.map((c) => c.stage), [journey.completed]);
  const track = useMemo<LngLat[]>(() => (isCurrent ? journey.track.map((p) => [p[0], p[1]] as LngLat) : []), [journey.track, isCurrent]);
  const user = loc.last ? { lon: loc.last.lon, lat: loc.last.lat } : null;
  const offRoute = isCurrent && walking && j.offRouteM != null && j.offRouteM > OFF_ROUTE_THRESHOLD_M ? j.offRouteM : null;

  const toggleLayer = (k: PoiCategory) => setLayers((ls) => (ls.includes(k) ? ls.filter((x) => x !== k) : [...ls, k]));

  const navigate = async () => {
    if (!isCurrent) startStage(stage.number);
    else if (journey.status === "resting") resumeStage();
    else if (journey.status !== "walking") startStage(stage.number);
    await loc.request();
  };

  const confirmFinish = () => {
    const msg = t("stage.finishConfirm", { n: stage.number });
    if (Platform.OS === "web") { if (window.confirm(msg)) finishStage(); return; }
    Alert.alert(msg, undefined, [{ text: t("common.cancel"), style: "cancel" }, { text: t("stage.finish"), onPress: finishStage }]);
  };

  const download = async () => {
    setDownloading(0);
    const ok = await prefetchStage(stage, (pct) => setDownloading(pct));
    setDownloading(null);
    markOffline(stage.number);
    if (!ok && Platform.OS !== "web") Alert.alert(t("stage.downloaded"), t("map.mapUnavailable"));
  };

  const sheetBottom = TAB_BAR_HEIGHT + Math.max(insets.bottom, 6) + 8;

  return (
    <View style={{ flex: 1, backgroundColor: color.canvas }}>
      <AppHeader
        title={t("map.title")}
        back={false}
        right={
          <IconButton label={t("map.layers")} tone="inverse" onPress={() => setShowLegend((v) => !v)}>
            <Icons.layers size={20} color="#fff" />
          </IconButton>
        }
      />
      <View style={{ flex: 1 }}>
        <CaminoMap
          stages={route.stages}
          towns={route.towns}
          currentStage={stage.number}
          completed={completedNums}
          track={track}
          pois={mapPois}
          user={user}
          bottomPadding={expanded ? 330 : 150}
          fitKey={fitKey}
          onPoi={(id) => router.push(`/poi/${id}`)}
          onTown={(id) => { const n = route.stages.find((s) => s.to === id)?.number; if (n) setViewStage(n); }}
          onReady={() => setMapError(null)}
          onError={(m) => setMapError(m)}
        />

        {/* Camadas */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.layerBar} contentContainerStyle={{ gap: 6, paddingHorizontal: 10 }}>
          {LAYERS.map((l) => {
            const on = layers.includes(l.key);
            return (
              <Pressable key={l.key} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggleLayer(l.key)} style={[styles.layerChip, on && { backgroundColor: color.navy900, borderColor: color.navy900 }]}>
                <View style={[styles.layerDot, { backgroundColor: POI_COLORS[l.key] }, on && { borderColor: "#fff" }]} />
                <Text variant="label" style={{ color: on ? "#fff" : color.navy900, fontSize: 12.5 }}>{t(l.label)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {showLegend ? (
          <View style={styles.legend}>
            <Legend swatch={<View style={[styles.lineSwatch, { backgroundColor: color.blue600, height: 5 }]} />} label={t("map.legendOfficial")} />
            <Legend swatch={<View style={[styles.lineSwatch, { backgroundColor: color.shell500 }]} />} label={t("map.legendDone")} />
            <Legend swatch={<View style={styles.youDot} />} label={t("map.legendYou")} />
            <Legend swatch={<View style={[styles.lineSwatch, { backgroundColor: "#5B8FD6" }]} />} label={t("map.legendAlt")} />
            <Text variant="caption" tone="muted" style={{ marginTop: 6 }}>{t("stage.routeSource")}</Text>
            <Text variant="caption" tone="muted" style={{ marginTop: 4 }}>{t("map.gpsNote")}</Text>
          </View>
        ) : null}

        {mapError ? (
          <View style={styles.mapErr}><Notice tone="warning">{t("map.mapUnavailable")}</Notice></View>
        ) : null}

        {offRoute ? (
          <View style={styles.offRoute} accessibilityLiveRegion="assertive">
            <Notice tone="warning">{t("stage.offRoute", { m: offRoute })}</Notice>
          </View>
        ) : null}

        <IconButton label={t("map.myLocation")} tone="surface" style={[styles.locate, { bottom: sheetBottom + (expanded ? 318 : 132) }]} onPress={async () => { await loc.request(); setFitKey((k) => k + 1); }}>
          <Icons.locate size={20} color={color.blue600} />
        </IconButton>

        {/* Bottom sheet da etapa (fiel ao ecrã 2) */}
        <View style={[styles.sheet, { bottom: sheetBottom }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={expanded ? "−" : "+"} onPress={() => setExpanded((e) => !e)} style={styles.grabber}>
            <View style={styles.grabBar} />
          </Pressable>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <IconButton label="←" onPress={() => setViewStage((n) => Math.max(1, n - 1))}><Icons.chevronLeft size={20} color={stage.number > 1 ? color.navy900 : color.lineStrong} /></IconButton>
            <View style={{ flex: 1 }}>
              <Text variant="h5" tone="navy900" numberOfLines={1}>{t("stage.title", { n: stage.number, from: stage.fromName, to: stage.toName })}</Text>
              <Text variant="caption" tone="muted" numberOfLines={1}>
                {formatKm(stage.distanceKm, intl)} · {formatDuration(minutes)} · {t("stage.difficulty")}: {t(`stage.${diff}`)}
              </Text>
            </View>
            <IconButton label="→" onPress={() => setViewStage((n) => Math.min(route.stages.length, n + 1))}><Icons.chevronRight size={20} color={stage.number < route.stages.length ? color.navy900 : color.lineStrong} /></IconButton>
          </View>

          {expanded ? (
            <>
              <View style={{ marginTop: 6 }}>
                {stage.profile.length ? (
                  <ElevationChart profile={stage.profile} label={t("stage.elevation")} progressM={isCurrent ? j.doneInStageKm * 1000 : null} height={86} />
                ) : (
                  <Text variant="caption" tone="muted">{t("stage.elevationUnavailable")}</Text>
                )}
              </View>
              <View style={{ flexDirection: "row", gap: 18, marginTop: 6, alignItems: "center" }}>
                <View style={styles.metric}><Icons.ascent size={16} color={color.navy900} /><Text variant="label" tone="navy900">{stage.ascentM ?? "—"} m</Text></View>
                <View style={styles.metric}><Icons.descent size={16} color={color.navy900} /><Text variant="label" tone="navy900">{stage.descentM ?? "—"} m</Text></View>
                <View style={{ flex: 1 }} />
                {offlineStages.includes(stage.number) ? <Badge label={t("stage.downloaded")} tone="success" /> : null}
                {isCurrent && walking ? <Badge label={t("map.tracking")} tone="blue" /> : null}
              </View>
            </>
          ) : null}

          <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
            {isCurrent && walking ? (
              <>
                <Button label={t("stage.pause")} variant="secondary" icon={<Icons.pause size={18} color={color.blue700} />} onPress={pauseStage} style={{ flex: 1 }} />
                <Button label={t("stage.finish")} icon={<Icons.finish size={18} color="#fff" />} onPress={confirmFinish} style={{ flex: 1.3 }} />
              </>
            ) : isCurrent && journey.status === "resting" ? (
              <>
                <Button label={t("stage.resume")} icon={<Icons.play size={18} color="#fff" />} onPress={navigate} style={{ flex: 1.3 }} />
                <Button label={t("stage.finish")} variant="secondary" onPress={confirmFinish} style={{ flex: 1 }} />
              </>
            ) : completedNums.includes(stage.number) ? (
              <View style={[styles.metric, { flex: 1, justifyContent: "center", height: 46 }]}><Icons.done size={18} color={color.success} /><Text variant="h6" tone="success">{t("common.done")}</Text></View>
            ) : (
              <Button label={t("stage.navigate")} icon={<Icons.navigate size={18} color="#fff" />} onPress={navigate} style={{ flex: 1 }} block />
            )}
            {!offlineStages.includes(stage.number) ? (
              <IconButton label={downloading != null ? t("stage.downloading", { pct: downloading }) : t("stage.download")} tone="surface" onPress={download}>
                <Icons.downloadOffline size={20} color={color.blue600} />
              </IconButton>
            ) : null}
          </View>
          {loc.permission === "denied" ? <Text variant="caption" tone="danger" style={{ marginTop: 8 }}>{t("map.locationDenied")}</Text> : null}
          <Pressable onPress={() => setExpanded((e) => !e)} style={styles.expandHint} accessibilityElementsHidden>
            {expanded ? <Icons.chevronDown size={14} color={color.neutral400} /> : <Icons.chevronUp size={14} color={color.neutral400} />}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function Legend({ swatch, label }: { swatch: React.ReactNode; label: string }) {
  return <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 3 }}>{swatch}<Text variant="caption" tone="inkSoft">{label}</Text></View>;
}

const styles = StyleSheet.create({
  layerBar: { position: "absolute", top: 10, left: 0, right: 0, flexGrow: 0 },
  layerChip: { flexDirection: "row", alignItems: "center", gap: 6, height: 34, paddingHorizontal: 11, borderRadius: 17, backgroundColor: "rgba(255,255,255,0.96)", borderWidth: 1, borderColor: color.line, ...shadow.card },
  layerDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: "transparent" },
  legend: { position: "absolute", top: 54, right: 10, left: 10, maxWidth: 360, alignSelf: "flex-end", backgroundColor: "#fff", borderRadius: radius.md, padding: 12, ...shadow.raised },
  lineSwatch: { width: 26, height: 4, borderRadius: 2 },
  youDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: color.blue600, borderWidth: 2.5, borderColor: "#fff", marginHorizontal: 6, ...shadow.card },
  mapErr: { position: "absolute", top: 54, left: 12, right: 12 },
  offRoute: { position: "absolute", top: 54, left: 12, right: 12 },
  locate: { position: "absolute", right: 14 },
  sheet: { position: "absolute", left: 10, right: 10, maxWidth: 620, alignSelf: "center", backgroundColor: "#fff", borderRadius: radius.xl, paddingHorizontal: 12, paddingBottom: 12, ...shadow.raised },
  grabber: { alignItems: "center", paddingTop: 8, paddingBottom: 4 },
  grabBar: { width: 38, height: 4, borderRadius: 2, backgroundColor: color.lineStrong },
  metric: { flexDirection: "row", alignItems: "center", gap: 4 },
  expandHint: { position: "absolute", top: 4, right: 12, padding: 4 },
});
