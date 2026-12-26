import { useMemo } from "react";
import { Image, Pressable, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import { buildPlan, formatDuration, formatKm, route } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { Badge, Button, Card, IconButton, Notice, ProgressBar, SectionTitle, Stat, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim } from "@/store/pilgrim";
import { stagePhoto } from "@/data/photos";
import { exportGpx } from "@/utils/gpx";
import { color, radius, space } from "@/theme";

export function CaminoScreen() {
  const { t, intl } = useT();
  const j = useJourney();
  const profile = usePilgrim((s) => s.profile);
  const rests = usePilgrim((s) => s.restAfterDays);
  const toggleRest = usePilgrim((s) => s.toggleRestAfter);
  const budget = usePilgrim((s) => s.dailyBudget);
  const setBudget = usePilgrim((s) => s.setDailyBudget);
  const setProfile = usePilgrim((s) => s.setProfile);
  const completed = new Set(j.completed.map((c) => c.stage));

  const plan = useMemo(() => buildPlan({ dailyKm: profile.dailyKm, pace: profile.pace, startDate: profile.startDate, restAfterDays: rests }), [profile.dailyKm, profile.pace, profile.startDate, rests]);
  const walkDays = plan.filter((d) => d.kind === "walk").length;

  const shareItinerary = async () => {
    const lines = plan.map((d) => (d.kind === "rest" ? `${t("plan.day", { n: d.day })}: ${t("plan.rest")} (${d.toName})` : `${t("plan.day", { n: d.day })}${d.date ? ` (${d.date})` : ""}: ${d.fromName} → ${d.toName} · ${formatKm(d.distanceKm, intl)}`));
    await Share.share({ message: `${route.name} — Camino+\n\n${lines.join("\n")}\n\n${route.source.attribution}` });
  };

  const img = stagePhoto(j.stage.to);

  return (
    <Page>
      <AppHeader title={t("home.myCamino")} back={false} />
      <Screen withTabBar contentStyle={{ padding: space[4], gap: space[4] }}>
        {/* Resumo */}
        <Card padded={false} style={{ overflow: "hidden" }}>
          <Image source={img.source} style={{ width: "100%", height: 120 }} resizeMode="cover" />
          <View style={{ padding: space[4] }}>
            <Text variant="caption" tone="textSecondary">{route.name}</Text>
            <Text variant="h3" tone="textPrimary">{t("stage.title", { n: j.stage.number, from: j.stage.fromName, to: j.stage.toName })}</Text>
            <View style={{ marginTop: 12 }}><ProgressBar value={j.totalPct} label={t("journey.walked", { km: formatKm(j.totalWalked, intl) })} /></View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 12 }}>
              <Stat value={formatKm(j.totalWalked, intl)} label={t("journey.walked", { km: "" }).trim()} />
              <Stat value={formatKm(j.remainingTotal, intl)} label={t("home.toSantiago")} />
              <Stat value={`${completed.size}/${route.stages.length}`} label={t("common.stages")} />
            </View>
            {img.credit ? <Text variant="micro" tone="textPlaceholder" style={{ marginTop: 10, fontSize: 9.5 }} numberOfLines={1}>{t("common.photoCredit")}: {img.credit.author} · {img.credit.license}</Text> : null}
          </View>
        </Card>

        {/* Plano */}
        <View>
          <SectionTitle title={`${t("plan.title")} · ${t("plan.days", { n: walkDays })}`} />
          <Card style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: space[3] }}>
            <View>
              <Text variant="label" tone="textPrimary">{t("profile.dailyDistance")}</Text>
              <Text variant="caption" tone="textSecondary">{t(`onboarding.pace${profile.pace[0].toUpperCase()}${profile.pace.slice(1)}`)}</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <IconButton label="−" onPress={() => setProfile({ dailyKm: Math.max(10, profile.dailyKm - 1) })}><Icons.remove size={18} color={color.textPrimary} /></IconButton>
              <Text variant="h4" tone="textPrimary" style={{ minWidth: 56, textAlign: "center" }} accessibilityLiveRegion="polite">{profile.dailyKm} km</Text>
              <IconButton label="+" onPress={() => setProfile({ dailyKm: Math.min(45, profile.dailyKm + 1) })}><Icons.add size={18} color={color.textPrimary} /></IconButton>
            </View>
          </Card>
          <Card padded={false}>
            {plan.map((d, i) => {
              const done = d.kind === "walk" && d.stages.every((n) => completed.has(n));
              const current = d.kind === "walk" && d.stages.includes(j.stage.number) && !done;
              return (
                <View key={`${d.day}-${d.kind}`} style={[styles.dayRow, i > 0 && styles.sep]}>
                  <View style={[styles.dayBadge, done && { backgroundColor: color.successBg }, current && { backgroundColor: color.primary }, d.kind === "rest" && { backgroundColor: color.surfaceSecondary }]}>
                    {d.kind === "rest" ? <Icons.accommodation size={16} color={color.secondary} /> : <Text variant="label" tone="textPrimary">{d.day}</Text>}
                  </View>
                  <Pressable style={{ flex: 1 }} disabled={d.kind === "rest"} onPress={() => router.push(`/etapa/${d.stages[0]}`)} accessibilityRole="button">
                    <Text variant="h6" tone="textPrimary">{d.kind === "rest" ? `${t("plan.rest")} · ${d.toName}` : `${d.fromName} → ${d.toName}`}</Text>
                    <Text variant="caption" tone="textSecondary">
                      {d.date ? new Date(d.date + "T00:00:00").toLocaleDateString(intl, { weekday: "short", day: "numeric", month: "short" }) + " · " : ""}
                      {d.kind === "walk" ? `${formatKm(d.distanceKm, intl)} · ${formatDuration(d.minutes)} · ${t("common.stage")} ${d.stages.join("+")}` : t("plan.day", { n: d.day })}
                    </Text>
                  </Pressable>
                  {d.kind === "walk" && i < plan.length - 1 ? (
                    <IconButton label={rests.includes(d.day) ? t("plan.removeRest") : t("plan.addRest")} onPress={() => toggleRest(d.day)}>
                      <Icons.accommodation size={18} color={rests.includes(d.day) ? color.secondary : color.textPlaceholder} />
                    </IconButton>
                  ) : d.kind === "walk" ? <Icons.chevronRight size={18} color={color.textPlaceholder} /> : null}
                </View>
              );
            })}
          </Card>
          <Text variant="caption" tone="textSecondary" style={{ marginTop: 8 }}>{t("stage.estimateNote", { pace: profile.pace === "relaxed" ? "3,6" : profile.pace === "brisk" ? "5,0" : "4,3" })}</Text>
        </View>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <Button label={t("plan.exportGpx")} variant="outline" icon={<Icons.download size={18} color={color.secondary} />} onPress={() => exportGpx()} style={{ flex: 1 }} />
          <Button label={t("plan.shareItinerary")} variant="outline" icon={<Icons.share size={18} color={color.secondary} />} onPress={shareItinerary} style={{ flex: 1 }} />
        </View>

        {/* Custos — orçamento do próprio peregrino (sem preços inventados) */}
        <Card>
          <Text variant="h5" tone="textPrimary">{t("plan.costTitle")}</Text>
          <Text variant="caption" tone="textSecondary" style={{ marginTop: 2 }}>{t("plan.costBody")}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <IconButton label="−" onPress={() => setBudget(Math.max(0, (budget ?? 40) - 5))}><Icons.remove size={18} color={color.textPrimary} /></IconButton>
              <Text variant="h4" tone="textPrimary" style={{ minWidth: 72, textAlign: "center" }}>{budget != null ? `${budget} €` : "—"}</Text>
              <IconButton label="+" onPress={() => setBudget((budget ?? 35) + 5)}><Icons.add size={18} color={color.textPrimary} /></IconButton>
              <Text variant="caption" tone="textSecondary">{t("plan.perDay")}</Text>
            </View>
            {budget != null ? <Stat value={`${budget * plan.length} €`} label={t("plan.estimatedTotal")} /> : null}
          </View>
        </Card>

        <View>
          <SectionTitle title={t("stage.stageList")} />
          <Card padded={false}>
            {route.stages.map((s, i) => (
              <Pressable key={s.number} onPress={() => router.push(`/etapa/${s.number}`)} accessibilityRole="button" style={({ pressed }) => [styles.dayRow, i > 0 && styles.sep, pressed && { backgroundColor: color.surfaceMuted }]}>
                <Text variant="label" tone="textSecondary" style={{ width: 22 }}>{s.number}</Text>
                <View style={{ flex: 1 }}>
                  <Text variant="h6" tone="textPrimary">{s.fromName} → {s.toName}</Text>
                  <Text variant="caption" tone="textSecondary">{formatKm(s.distanceKm, intl)} · ↑{s.ascentM ?? "—"} m</Text>
                </View>
                {completed.has(s.number) ? <Badge label={t("common.done")} tone="success" /> : s.number === j.stage.number ? <Badge label={t("journey.current")} tone="shell" /> : null}
                <Icons.chevronRight size={18} color={color.textPlaceholder} />
              </Pressable>
            ))}
          </Card>
        </View>
        <Notice tone="neutral">{t("stage.routeSource")}</Notice>
      </Screen>
    </Page>
  );
}

const styles = StyleSheet.create({
  dayRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 10, minHeight: 58 },
  sep: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border },
  dayBadge: { width: 32, height: 32, borderRadius: radius.sm, backgroundColor: color.surfaceSecondary, alignItems: "center", justifyContent: "center" },
});
