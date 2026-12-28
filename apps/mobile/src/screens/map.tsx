import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icons } from "@/components/icon";
import { difficulty, estimateMinutes, formatDuration, formatKm, pois as allPois, route, OFF_ROUTE_THRESHOLD_M, type LngLat, type PoiCategory } from "@camino/data";
import { AppHeader } from "@/components/layout";
import { GpsNotice } from "@/components/gps-notice";
import { CaminoMap } from "@/components/map/caminho-map";
import { MAP_COLORS, POI_COLORS } from "@/components/map/map-script";
import { ElevationChart } from "@/components/elevation-chart";
import { Badge, Button, IconButton, Notice, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { useLocation } from "@/hooks/use-location";
import { useNow } from "@/hooks/use-now";
import { usePilgrim } from "@/store/pilgrim";
import { prefetchStage } from "@/utils/offline";
import { alpha, color, radius, shadow, space, TAB_BAR_HEIGHT } from "@/theme";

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
  const fitKey = 0;
  const [downloading, setDownloading] = useState<number | null>(null);
  const [locateKey, setLocateKey] = useState(0);
  const [follow, setFollow] = useState(false);
  const [focused, setFocused] = useState(true);
  const now = useNow();
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));

  const walking = journey.status === "walking";
  // Enquanto caminha (ou descansa) o LocationTracker global já segue o GPS; fora disso, só acompanha a posição com o mapa à vista.
  const tracked = walking || journey.status === "resting";
  const loc = useLocation({ watch: focused && !tracked });
  const { permission, request: requestLoc, last: lastLoc } = loc;
  // Mostra a bolinha azul logo ao abrir o mapa, se a permissão já foi dada.
  useEffect(() => {
    if (focused && permission === "granted" && (!lastLoc || Date.now() - lastLoc.at > 120000)) void requestLoc();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused, permission]);
  if (follow && !walking) setFollow(false);
  const stage = route.stages.find((s) => s.number === viewStage) ?? route.stages[0];
  const isCurrent = stage.number === journey.currentStage;
  const minutes = estimateMinutes(stage.distanceKm, stage.ascentM, pace);
  const diff = difficulty(stage.distanceKm, stage.ascentM);

  const { startKm, endKm } = stage;
  const mapPois = useMemo(
    () => allPois.filter((p) => layers.includes(p.category) && p.routeKm >= startKm - 2 && p.routeKm <= endKm + 2 && p.distanceToRouteM < 2500).map((p) => ({ id: p.id, category: p.category, name: p.name, lon: p.lon, lat: p.lat })),
    [layers, startKm, endKm],
  );
  const completedNums = useMemo(() => journey.completed.map((c) => c.stage), [journey.completed]);
  const track = useMemo<LngLat[]>(() => (isCurrent ? journey.track.map((p) => [p[0], p[1]] as LngLat) : []), [journey.track, isCurrent]);
  const user = loc.last ? { lon: loc.last.lon, lat: loc.last.lat, accuracy: loc.last.accuracy } : null;
  const offRoute = isCurrent && walking && j.offRouteM != null && j.offRouteM > OFF_ROUTE_THRESHOLD_M ? j.offRouteM : null;

  const toggleLayer = (k: PoiCategory) => setLayers((ls) => (ls.includes(k) ? ls.filter((x) => x !== k) : [...ls, k]));

  const navigate = async () => {
    if (!isCurrent) startStage(stage.number);
    else if (journey.status === "resting") resumeStage();
    else if (journey.status !== "walking") startStage(stage.number);
    const p = await loc.request();
    if (p) { setFollow(true); setLocateKey((k) => k + 1); }
  };

  const locate = async () => {
    const p = await loc.request();
    if (!p) return;
    setLocateKey((k) => k + 1);
    if (walking) setFollow(true);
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
    if (ok) markOffline(stage.number);
    else if (Platform.OS === "web") window.alert(t("map.downloadFailed"));
    else Alert.alert(t("map.downloadFailed"));
  };

  const sheetBottom = TAB_BAR_HEIGHT + Math.max(insets.bottom, 6) + 8;

  return (
    <View style={{ flex: 1, backgroundColor: color.background }}>
      <AppHeader
        title={t("map.title")}
        back={false}
        right={
          <IconButton label={t("map.layers")} tone="inverse" onPress={() => setShowLegend((v) => !v)}>
            <Icons.layers size={20} color={color.white} />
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
          locateKey={locateKey}
          follow={follow}
          onUserPan={() => setFollow(false)}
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
              <Pressable key={l.key} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggleLayer(l.key)} style={[styles.layerChip, on && { backgroundColor: color.surfaceDark, borderColor: color.surfaceDark }]}>
                <View style={[styles.layerDot, { backgroundColor: POI_COLORS[l.key] }, on && { borderColor: color.white }]} />
                <Text variant="label" style={{ color: on ? color.white : color.textPrimary, fontSize: 12.5 }}>{t(l.label)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {showLegend ? (
          <View style={styles.legend}>
            <Legend swatch={<View style={[styles.lineSwatch, { backgroundColor: MAP_COLORS.current, height: 5 }]} />} label={t("map.legendOfficial")} />
            <Legend swatch={<View style={[styles.lineSwatch, { backgroundColor: color.primary }]} />} label={t("map.legendDone")} />
            <Legend swatch={<View style={styles.youDot} />} label={t("map.legendYou")} />
            <Legend swatch={<View style={[styles.lineSwatch, { backgroundColor: MAP_COLORS.route }]} />} label={t("map.legendAlt")} />
            <Text variant="caption" tone="textSecondary" style={{ marginTop: 6 }}>{t("stage.routeSource")}</Text>
            <Text variant="caption" tone="textSecondary" style={{ marginTop: 4 }}>{t("map.gpsNote")}</Text>
          </View>
        ) : null}

        {mapError ? (
          <View style={styles.mapErr}><Notice tone="warning">{t("map.mapUnavailable")}</Notice></View>
        ) : null}

        {loc.issue ? (
          <View style={styles.mapErr}><GpsNotice issue={loc.issue} onRetry={locate} /></View>
        ) : null}

        {offRoute ? (
          <View style={styles.offRoute} accessibilityLiveRegion="assertive">
            <Notice tone="warning">{t("stage.offRoute", { m: offRoute })}</Notice>
          </View>
        ) : null}

        <IconButton label={follow ? t("gps.following") : t("map.myLocation")} tone="surface" style={[styles.locate, { bottom: sheetBottom + (expanded ? 318 : 132) }, follow && { backgroundColor: color.secondary }]} onPress={locate}>
          <Icons.locate size={20} color={follow ? color.white : color.secondary} />
        </IconButton>

        {/* Bottom sheet da etapa (fiel ao ecrã 2) */}
        <View style={[styles.sheet, { bottom: sheetBottom }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={expanded ? "−" : "+"} onPress={() => setExpanded((e) => !e)} style={styles.grabber}>
            <View style={styles.grabBar} />
          </Pressable>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <IconButton label="←" onPress={() => setViewStage((n) => Math.max(1, n - 1))}><Icons.chevronLeft size={20} color={stage.number > 1 ? color.textPrimary : color.borderStrong} /></IconButton>
            <View style={{ flex: 1 }}>
              <Text variant="h5" tone="textPrimary" numberOfLines={1}>{t("stage.title", { n: stage.number, from: stage.fromName, to: stage.toName })}</Text>
              <Text variant="caption" tone="textSecondary" numberOfLines={1}>
                {formatKm(stage.distanceKm, intl)} · {formatDuration(minutes)} · {t("stage.difficulty")}: {t(`stage.${diff}`)}
              </Text>
            </View>
            <IconButton label="→" onPress={() => setViewStage((n) => Math.min(route.stages.length, n + 1))}><Icons.chevronRight size={20} color={stage.number < route.stages.length ? color.textPrimary : color.borderStrong} /></IconButton>
          </View>

          {expanded ? (
            <>
              <View style={{ marginTop: 6 }}>
                {stage.profile.length ? (
                  <ElevationChart profile={stage.profile} label={t("stage.elevation")} progressM={isCurrent ? j.doneInStageKm * 1000 : null} height={86} />
                ) : (
                  <Text variant="caption" tone="textSecondary">{t("stage.elevationUnavailable")}</Text>
                )}
              </View>
              <View style={{ flexDirection: "row", columnGap: 14, rowGap: 6, marginTop: 6, alignItems: "center", flexWrap: "wrap" }}>
                <View style={styles.metric}><Icons.ascent size={16} color={color.textPrimary} /><Text variant="label" tone="textPrimary">{stage.ascentM ?? "—"} m</Text></View>
                <View style={styles.metric}><Icons.descent size={16} color={color.textPrimary} /><Text variant="label" tone="textPrimary">{stage.descentM ?? "—"} m</Text></View>
                <View style={{ flexGrow: 1 }} />
                {offlineStages.includes(stage.number) ? <Badge label={t("stage.downloaded")} tone="success" /> : null}
                {loc.last && now - loc.last.at < 10 * 60 * 1000 ? (() => {
                  const weak = !!loc.last.accuracy && loc.last.accuracy > 60;
                  return (
                    <View style={[styles.gpsPill, weak && { backgroundColor: color.warningBg }]}>
                      <View style={[styles.gpsDot, { backgroundColor: weak ? color.warning : color.success }]} />
                      <Text variant="micro" style={{ color: weak ? color.warningText : color.textPrimary }}>{weak ? t("gps.weak") : t("gps.accuracy", { m: Math.round(loc.last.accuracy ?? 0) })}</Text>
                    </View>
                  );
                })() : null}
                {isCurrent && walking ? <Badge label={t("map.tracking")} tone="brand" /> : null}
              </View>
            </>
          ) : null}

          <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
            {isCurrent && walking ? (
              <>
                <Button label={t("stage.pause")} variant="secondary" icon={<Icons.pause size={18} color={color.secondaryStrong} />} onPress={pauseStage} style={{ flexGrow: 1, flexShrink: 1, flexBasis: "auto", paddingHorizontal: 12 }} />
                <Button label={t("stage.finish")} icon={<Icons.finish size={18} color={color.primaryForeground} />} onPress={confirmFinish} style={{ flexGrow: 1, flexShrink: 1, flexBasis: "auto", paddingHorizontal: 12 }} />
              </>
            ) : isCurrent && journey.status === "resting" ? (
              <>
                <Button label={t("stage.resume")} icon={<Icons.play size={18} color={color.primaryForeground} />} onPress={navigate} style={{ flex: 1.3 }} />
                <Button label={t("stage.finish")} variant="secondary" onPress={confirmFinish} style={{ flex: 1 }} />
              </>
            ) : completedNums.includes(stage.number) ? (
              <View style={[styles.metric, { flex: 1, justifyContent: "center", height: 46 }]}><Icons.done size={18} color={color.success} /><Text variant="h6" tone="successText">{t("common.done")}</Text></View>
            ) : (
              <Button label={t("stage.navigate")} icon={<Icons.navigate size={18} color={color.primaryForeground} />} onPress={navigate} style={{ flex: 1 }} block />
            )}
            {!offlineStages.includes(stage.number) ? (
              <IconButton label={downloading != null ? t("stage.downloading", { pct: downloading }) : t("stage.download")} tone="surface" onPress={download}>
                <Icons.downloadOffline size={20} color={color.secondary} />
              </IconButton>
            ) : null}
          </View>
          <Pressable onPress={() => setExpanded((e) => !e)} style={styles.expandHint} accessibilityElementsHidden>
            {expanded ? <Icons.chevronDown size={14} color={color.textPlaceholder} /> : <Icons.chevronUp size={14} color={color.textPlaceholder} />}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function Legend({ swatch, label }: { swatch: React.ReactNode; label: string }) {
  return <View style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 3 }}>{swatch}<Text variant="caption" tone="textPrimary">{label}</Text></View>;
}

const styles = StyleSheet.create({
  layerBar: { position: "absolute", top: 10, left: 0, right: 0, flexGrow: 0 },
  layerChip: { flexDirection: "row", alignItems: "center", gap: 6, height: 34, paddingHorizontal: 11, borderRadius: 17, backgroundColor: alpha(color.white, 0.96), borderWidth: 1, borderColor: color.border, ...shadow.card },
  layerDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: "transparent" },
  legend: { position: "absolute", top: 54, right: 10, left: 10, maxWidth: 360, alignSelf: "flex-end", backgroundColor: color.white, borderRadius: radius.md, padding: 12, ...shadow.raised },
  lineSwatch: { width: 26, height: 4, borderRadius: 2 },
  youDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: MAP_COLORS.user, borderWidth: 3, borderColor: color.primary, marginHorizontal: 6, ...shadow.card },
  mapErr: { position: "absolute", top: 54, left: 12, right: 12 },
  offRoute: { position: "absolute", top: 54, left: 12, right: 12 },
  locate: { position: "absolute", right: 14 },
  gpsPill: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: color.surfaceMuted, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  gpsDot: { width: 7, height: 7, borderRadius: 4 },
  sheet: { position: "absolute", left: 10, right: 10, maxWidth: 620, alignSelf: "center", backgroundColor: color.white, borderRadius: radius.xl, paddingHorizontal: 12, paddingBottom: 12, ...shadow.raised },
  grabber: { alignItems: "center", paddingTop: 8, paddingBottom: 14, marginBottom: -10, zIndex: 1 },
  grabBar: { width: 38, height: 4, borderRadius: 2, backgroundColor: color.borderStrong },
  metric: { flexDirection: "row", alignItems: "center", gap: 4 },
  expandHint: { position: "absolute", top: 4, right: 12, padding: 4 },
});
