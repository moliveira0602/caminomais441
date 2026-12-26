import { Image, View } from "react-native";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import { difficulty, estimateMinutes, formatDuration, formatKm, getStage, poisAlong, route } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { ElevationChart } from "@/components/elevation-chart";
import { PoiRow } from "@/components/poi";
import { Button, Card, EmptyState, Notice, SectionTitle, Text } from "@/components/ui";
import { ConditionsPanel } from "@/components/conditions-panel";
import { useT } from "@/i18n";
import { usePilgrim } from "@/store/pilgrim";
import { stagePhoto } from "@/data/photos";
import { color, space } from "@/theme";

export function StageDetail({ n }: { n: number }) {
  const { t, intl } = useT();
  const stage = getStage(n);
  const pace = usePilgrim((s) => s.profile.pace);
  const journey = usePilgrim((s) => s.journey);
  const startStage = usePilgrim((s) => s.startStage);
  if (!stage) return <Page><AppHeader title={t("common.stage")} /><EmptyState title={t("common.unknown")} /></Page>;

  const minutes = estimateMinutes(stage.distanceKm, stage.ascentM, pace);
  const diff = difficulty(stage.distanceKm, stage.ascentM);
  const img = stagePhoto(stage.to);
  const lodging = poisAlong(stage.endKm - 3, stage.endKm + 1.5, { category: "accommodation", maxOffRouteM: 1500 }).slice(0, 5);
  const water = poisAlong(stage.startKm, stage.endKm, { category: "water", maxOffRouteM: 250 });
  const heritage = poisAlong(stage.startKm, stage.endKm, { category: ["heritage", "church"], maxOffRouteM: 400 }).slice(0, 6);
  const done = journey.completed.some((c) => c.stage === n);

  return (
    <Page>
      <AppHeader title={t("stage.short", { from: stage.fromName, to: stage.toName })} />
      <Screen contentStyle={{ gap: space[4], paddingBottom: space[4] }}>
        <View>
          <Image source={img.source} style={{ width: "100%", height: 190 }} resizeMode="cover" />
          {img.credit ? <Text variant="micro" tone="textSecondary" style={{ paddingHorizontal: space[4], paddingTop: 4, fontSize: 9.5 }} numberOfLines={1}>{t("common.photoCredit")}: {img.credit.author} · {img.credit.license} · Wikimedia Commons</Text> : null}
        </View>
        <View style={{ paddingHorizontal: space[4], gap: space[4] }}>
          <View>
            <Text variant="caption" tone="textSecondary">{t("common.stage")} {stage.number} · {route.name}</Text>
            <Text variant="h1" tone="textPrimary" accessibilityRole="header">{stage.fromName} → {stage.toName}</Text>
          </View>
          <Card>
            <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 14 }}>
              <Metric icon={<Icons.navigate size={18} color={color.secondary} />} value={formatKm(stage.distanceKm, intl)} label={t("stage.km", { km: `${stage.startKm}–${stage.endKm}` })} />
              <Metric icon={<Icons.time size={18} color={color.secondary} />} value={formatDuration(minutes)} label={t("stage.duration")} />
              <Metric icon={<Icons.pace size={18} color={color.secondary} />} value={t(`stage.${diff}`)} label={t("stage.difficulty")} />
              <Metric icon={<Icons.ascent size={18} color={color.secondary} />} value={`${stage.ascentM ?? "—"} m`} label={t("stage.ascent")} />
              <Metric icon={<Icons.descent size={18} color={color.secondary} />} value={`${stage.descentM ?? "—"} m`} label={t("stage.descent")} />
              <Metric icon={<Icons.elevation size={18} color={color.secondary} />} value={`${stage.maxElevationM ?? "—"} m`} label={t("stage.maxAlt")} />
            </View>
            <View style={{ marginTop: 16 }}>
              <Text variant="label" tone="textPrimary" style={{ marginBottom: 6 }}>{t("stage.elevation")}</Text>
              {stage.profile.length ? <ElevationChart profile={stage.profile} label={t("stage.elevation")} height={110} /> : <Text variant="caption" tone="textSecondary">{t("stage.elevationUnavailable")}</Text>}
            </View>
            <Text variant="caption" tone="textSecondary" style={{ marginTop: 10 }}>{t("stage.estimateNote", { pace: pace === "relaxed" ? "3,6" : pace === "brisk" ? "5,0" : "4,3" })}</Text>
          </Card>

          {!done ? (
            <Button label={journey.currentStage === n && journey.status === "walking" ? t("home.mapNav") : t("stage.navigate")} icon={<Icons.navigate size={18} color={color.primaryForeground} />} onPress={() => { if (!(journey.currentStage === n && journey.status === "walking")) startStage(n); router.push("/mapa"); }} block size="lg" />
          ) : null}

          <ConditionsPanel lat={stage.geometry.at(-1)![1]} lon={stage.geometry.at(-1)![0]} place={stage.toName} stage={stage} />

          <View>
            <SectionTitle title={`${t("accommodations.title")} · ${stage.toName}`} action={<Button label={t("common.seeAll")} variant="ghost" size="sm" onPress={() => router.push(`/alojamentos?stage=${n}`)} />} />
            <Card padded={false}>
              {lodging.length ? lodging.map((p) => <PoiRow key={p.id} poi={p} />) : <Text variant="caption" tone="textSecondary" style={{ padding: space[4] }}>{t("assistant.none")}</Text>}
            </Card>
          </View>

          <View>
            <SectionTitle title={`${t("services.water")} · ${water.length}`} />
            <Card padded={false}>
              {water.slice(0, 4).map((p) => <PoiRow key={p.id} poi={p} />)}
              {!water.length ? <Text variant="caption" tone="textSecondary" style={{ padding: space[4] }}>{t("assistant.none")}</Text> : null}
            </Card>
          </View>

          {heritage.length ? (
            <View>
              <SectionTitle title={t("heritage.heritageNearby")} />
              <Card padded={false}>{heritage.map((p) => <PoiRow key={p.id} poi={p} />)}</Card>
            </View>
          ) : null}

          <Notice tone="neutral">{`${t("stage.routeSource")} ${route.elevationSource ? `${t("stage.elevation")}: ${route.elevationSource.name} (${route.elevationSource.license}).` : ""}`}</Notice>
        </View>
      </Screen>
    </Page>
  );
}

function Metric({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <View style={{ width: "33.33%", gap: 3, paddingRight: 8 }}>
      {icon}
      <Text variant="h5" tone="textPrimary">{value}</Text>
      <Text variant="caption" tone="textSecondary" numberOfLines={2}>{label}</Text>
    </View>
  );
}
