import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ActivityIndicator, Linking, ScrollView, StyleSheet, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icons } from "@/components/icon";
import { estimateMinutes, getPoi, getStage, route } from "@camino/data";
import { AppHeader, Page } from "@/components/layout";
import { CaminoMap } from "@/components/map/caminho-map";
import { POI_COLORS } from "@/components/map/map-script";
import { GpsNotice } from "@/components/gps-notice";
import { formatDistanceM, PoiIcon, poiTitle, poiType } from "@/components/poi";
import { Button, EmptyState, IconButton, Notice, Text } from "@/components/ui";
import { useT, type TFn } from "@/i18n";
import { FAR_M, useDirections, type NavStep } from "@/hooks/use-directions";
import { useLocation } from "@/hooks/use-location";
import { useNow } from "@/hooks/use-now";
import { usePilgrim } from "@/store/pilgrim";
import { color, radius, shadow, space } from "@/theme";


/** Chave de texto e rotação da seta (graus) para cada manobra do motor de rotas. */
function maneuver(s: NavStep): { key: string; deg: number } {
  const m = s.modifier ?? "";
  if (s.type === "depart") return { key: "depart", deg: 0 };
  if (s.type === "arrive") return { key: "arrive", deg: 0 };
  if (/roundabout|rotary/.test(s.type)) return { key: "roundabout", deg: 0 };
  if (m === "uturn") return { key: "uturn", deg: 180 };
  if (m === "sharp left") return { key: "sharpLeft", deg: -135 };
  if (m === "sharp right") return { key: "sharpRight", deg: 135 };
  if (m === "slight left") return { key: "slightLeft", deg: -45 };
  if (m === "slight right") return { key: "slightRight", deg: 45 };
  if (m === "left") return { key: "left", deg: -90 };
  if (m === "right") return { key: "right", deg: 90 };
  return { key: "straight", deg: 0 };
}

function instruction(t: TFn, s: NavStep) {
  const { key } = maneuver(s);
  const base = t(`walkNav.${key}`);
  return s.name && key !== "arrive" ? `${base} ${t("walkNav.onto", { name: s.name })}` : base;
}

function Arrow({ step, size = 26, tint = color.white }: { step: NavStep; size?: number; tint?: string }) {
  const m = maneuver(step);
  return m.key === "arrive"
    ? <Icons.pin size={size} color={tint} />
    : <View style={{ transform: [{ rotate: `${m.deg}deg` }] }}><Icons.arrowUp size={size} color={tint} /></View>;
}

export type NavPoint = { lon: number; lat: number; name: string };

/** Destino de navegação: um ponto de interesse (id) ou um ponto qualquer (ex.: entrada do Caminho). */
type Dest = { lon: number; lat: number; title: string; subtitle: string; color: string; icon: ReactNode; phone?: string | null; stage: number };

export function NavigateScreen({ id, point }: { id?: string; point?: NavPoint }) {
  const { t, intl } = useT();
  const insets = useSafeAreaInsets();
  const poi = id ? getPoi(id) : undefined;
  const pace = usePilgrim((s) => s.profile.pace);
  const status = usePilgrim((s) => s.journey.status);
  const tracked = status === "walking" || status === "resting";
  const [focused, setFocused] = useState(true);
  const now = useNow();
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));

  // Com a etapa em curso o LocationTracker global já segue o GPS; fora disso segue-se aqui, só com o ecrã à vista.
  const loc = useLocation({ watch: focused && !tracked });
  const { request, last } = loc;
  useEffect(() => { void request(); }, [request]);
  const from = last && now - last.at < 10 * 60 * 1000 ? { lon: last.lon, lat: last.lat } : null;
  const dest: Dest | null = useMemo(() => {
    if (poi) {
      const st = route.stages.find((x) => poi.routeKm >= x.startKm && poi.routeKm <= x.endKm) ?? getStage(1)!;
      return { lon: poi.lon, lat: poi.lat, title: poiTitle(poi, t), subtitle: poiType(poi, t) ?? t("common.directions"), color: POI_COLORS[poi.category], icon: <PoiIcon category={poi.category} size={20} />, phone: poi.phone, stage: st.number };
    }
    if (point) return { lon: point.lon, lat: point.lat, title: point.name, subtitle: t("discover.accessPoint"), color: color.secondary, icon: <Icons.pin size={20} color={color.secondary} />, stage: 1 };
    return null;
  }, [poi, point, t]);
  const to = useMemo(() => (dest ? { lon: dest.lon, lat: dest.lat } : { lon: 0, lat: 0 }), [dest]);
  const { dir, loading, progress, recalc } = useDirections(dest ? from : null, to);

  const [navigating, setNavigating] = useState(false);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [fitKey, setFitKey] = useState(0);
  const [locateKey, setLocateKey] = useState(0);
  const [sheetH, setSheetH] = useState(300);
  // Reenquadra a rota inteira quando chega/recalcula ou quando a folha muda de altura (passos abertos).
  const [framed, setFramed] = useState<{ dir: typeof dir; sheetH: number }>({ dir: null, sheetH });
  if (framed.dir !== dir || framed.sheetH !== sheetH) {
    setFramed({ dir, sheetH });
    if (dir && !navigating) setFitKey((k) => k + 1);
  }

  if (!dest) return <Page><AppHeader title={t("common.directions")} /><EmptyState title={t("common.unknown")} /></Page>;

  const far = !!dir && dir.source === "straight" && dir.distanceM > FAR_M;
  const remainingM = progress?.remainingM ?? dir?.distanceM ?? 0;
  const minutes = Math.max(1, estimateMinutes(remainingM / 1000, 0, pace));
  const arrival = new Date(now + minutes * 60000).toLocaleTimeString(intl, { hour: "2-digit", minute: "2-digit" });
  const next = progress?.next ?? dir?.steps[1] ?? null;
  const arrived = !!progress?.arrived;
  const user = from ? { lon: from.lon, lat: from.lat, accuracy: last?.accuracy ?? null } : null;
  const sheetBottom = Math.max(insets.bottom, 8) + 8;

  const start = () => { setNavigating(true); setLocateKey((k) => k + 1); };

  return (
    <Page>
      <AppHeader title={dest.title} />
      <View style={{ flex: 1 }}>
        <CaminoMap
          stages={point ? [] : route.stages}
          towns={point ? [] : route.towns}
          currentStage={dest.stage}
          completed={[]}
          track={[]}
          pois={[]}
          user={user}
          bottomPadding={sheetH + sheetBottom + 36}
          fitKey={0}
          directions={dir ? { line: dir.line, dest: { lon: dest.lon, lat: dest.lat, color: dest.color } } : null}
          directionsFitKey={fitKey}
          locateKey={locateKey}
          follow={navigating}
          onUserPan={() => setNavigating(false)}
        />

        {from ? (
          <IconButton label={t("walkNav.center")} tone="surface" style={[styles.locate, { bottom: sheetBottom + sheetH + 12 }]} onPress={() => { setNavigating(true); setLocateKey((k) => k + 1); }}>
            <Icons.locate size={20} color={navigating ? color.secondary : color.textPrimary} />
          </IconButton>
        ) : null}

        <View style={[styles.sheet, { bottom: sheetBottom }]} onLayout={(e) => setSheetH(Math.round(e.nativeEvent.layout.height))}>
          {/* destino */}
          <View style={styles.dest}>
            <View style={[styles.destIcon, { backgroundColor: `${dest.color}18` }]}>{dest.icon}</View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant="h6" tone="textPrimary" numberOfLines={1}>{dest.title}</Text>
              <Text variant="caption" tone="textSecondary" numberOfLines={1}>{dest.subtitle}</Text>
            </View>
            {dest.phone ? (
              <IconButton label={`${t("common.call")} · ${dest.phone}`} onPress={() => { void Linking.openURL(`tel:${dest.phone!.replace(/[^\d+]/g, "")}`); }}>
                <Icons.call size={20} color={color.secondary} />
              </IconButton>
            ) : null}
          </View>

          {!from ? (
            <View style={{ gap: 10, marginTop: 10 }}>
              {loc.issue ? <GpsNotice issue={loc.issue} onRetry={() => { void request(); }} /> : <Notice>{t("walkNav.needGps")}</Notice>}
              <Button label={t("walkNav.enableGps")} icon={<Icons.locate size={18} color={color.primaryForeground} />} onPress={() => { void request(); }} block />
            </View>
          ) : !dir ? (
            <View style={styles.loading}><ActivityIndicator color={color.secondary} /><Text variant="bodySm" tone="textSecondary">{t("walkNav.routing")}</Text></View>
          ) : far ? (
            <View style={{ gap: 8, marginTop: 10 }}>
              <Notice tone="warning">{t("walkNav.farTrip", { dist: formatDistanceM(dir.distanceM, intl) })}</Notice>
              <Text variant="micro" tone="textSecondary" style={{ textTransform: "none" }}>{t("walkNav.credit")}</Text>
            </View>
          ) : (
            <>
              {/* próxima instrução */}
              {next ? (
                <View style={[styles.banner, arrived && { backgroundColor: color.success }]} accessibilityLiveRegion="polite">
                  <Arrow step={arrived ? { type: "arrive", name: "", distanceM: 0, durationS: 0, at: [0, 0] } : next} />
                  <Text variant="h5" tone="white" style={{ flex: 1 }} numberOfLines={2}>{arrived ? t("walkNav.arrived") : instruction(t, next)}</Text>
                  {!arrived && progress ? <Text variant="h5" tone="white">{formatDistanceM(progress.distanceToNextM, intl)}</Text> : null}
                </View>
              ) : null}

              {/* resumo */}
              <View style={styles.summary}>
                <View style={styles.sum}><Icons.walk size={16} color={color.textPrimary} /><Text variant="label" tone="textPrimary">{formatDistanceM(remainingM, intl)}</Text></View>
                <View style={styles.sum}><Icons.clock size={16} color={color.textPrimary} /><Text variant="label" tone="textPrimary">{t("walkNav.min", { m: minutes })}</Text></View>
                <View style={styles.sum}><Icons.eta size={16} color={color.textPrimary} /><Text variant="label" tone="textPrimary">{t("walkNav.arrival", { time: arrival })}</Text></View>
              </View>

              {dir.source === "straight" ? <Notice tone="warning">{t("walkNav.offline")}</Notice> : null}

              <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
                {navigating
                  ? <Button label={t("walkNav.stop")} variant="secondary" icon={<Icons.pause size={18} color={color.secondaryStrong} />} onPress={() => setNavigating(false)} style={{ flex: 1 }} />
                  : <Button label={t("walkNav.start")} icon={<Icons.navigate size={18} color={color.primaryForeground} />} onPress={start} style={{ flex: 1 }} />}
                <IconButton label={t("walkNav.recalc")} onPress={() => { void recalc(); }} style={styles.recalc}>
                  {loading ? <ActivityIndicator color={color.secondary} /> : <Icons.reset size={22} color={color.secondary} />}
                </IconButton>
              </View>

              <Text variant="label" tone="secondary" style={{ marginTop: 10, alignSelf: "center" }} onPress={() => setStepsOpen((v) => !v)} accessibilityRole="button">
                {stepsOpen ? t("walkNav.hideSteps") : `${t("walkNav.steps")} (${dir.steps.length})`}
              </Text>
              {stepsOpen ? (
                <ScrollView style={{ maxHeight: 180, marginTop: 6 }} nestedScrollEnabled>
                  {dir.steps.map((s, i) => (
                    <View key={i} style={[styles.stepRow, progress && i === progress.current && { backgroundColor: color.surfaceSecondary }]}>
                      <View style={styles.stepIcon}><Arrow step={s} size={18} tint={color.textPrimary} /></View>
                      <Text variant="bodySm" tone="textPrimary" style={{ flex: 1 }}>{instruction(t, s)}</Text>
                      {s.distanceM > 0 ? <Text variant="caption" tone="textSecondary">{formatDistanceM(s.distanceM, intl)}</Text> : null}
                    </View>
                  ))}
                </ScrollView>
              ) : null}
              <Text variant="micro" tone="textSecondary" style={{ marginTop: 8, textTransform: "none" }}>{t("walkNav.credit")}</Text>
            </>
          )}
        </View>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  locate: { position: "absolute", right: 14 },
  sheet: { position: "absolute", left: 10, right: 10, maxWidth: 620, alignSelf: "center", backgroundColor: color.white, borderRadius: radius.xl, padding: 12, ...shadow.raised },
  dest: { flexDirection: "row", alignItems: "center", gap: 10 },
  destIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  recalc: { width: 50, height: 50, borderRadius: 14, borderWidth: 1.5, borderColor: color.secondary, alignItems: "center", justifyContent: "center" },
  loading: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 18, justifyContent: "center" },
  banner: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: color.surfaceDark, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, marginTop: 10 },
  summary: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 6, marginTop: 10, alignItems: "center" },
  sum: { flexDirection: "row", alignItems: "center", gap: 6 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, paddingHorizontal: 6, borderRadius: 8 },
  stepIcon: { width: 28, height: 28, alignItems: "center", justifyContent: "center" },
});
