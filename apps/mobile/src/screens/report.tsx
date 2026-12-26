import { StyleSheet, View } from "react-native";
import { Icons } from "@/components/icon";
import { formatDuration, getStage, route } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { Logo } from "@/components/shell";
import { Button, Card, ProgressBar, SectionTitle, Stat, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim } from "@/store/pilgrim";
import { shareText } from "@/utils/share";
import { color, radius, space } from "@/theme";

/** Relatório da peregrinação: apenas o que foi efetivamente registado neste dispositivo. */
export function ReportScreen() {
  const { t, intl } = useT();
  const j = useJourney();
  const profile = usePilgrim((s) => s.profile);
  const journal = usePilgrim((s) => s.journal);
  const stamps = usePilgrim((s) => s.stamps);
  const done = [...j.completed].sort((a, b) => a.stage - b.stage);
  const ascent = done.reduce((a, c) => a + (getStage(c.stage)?.ascentM ?? 0), 0);
  const activeMin = done.reduce((a, c) => a + (c.activeMin ?? 0), 0);
  const hasTime = done.some((c) => c.activeMin != null);
  const first = done.length ? new Date(Math.min(...done.map((c) => +new Date(c.finishedAt)))) : null;
  const last = done.length ? new Date(Math.max(...done.map((c) => +new Date(c.finishedAt)))) : null;
  const fmt = (d: Date) => d.toLocaleDateString(intl, { day: "numeric", month: "long", year: "numeric" });

  const share = () => {
    const lines = [
      `${t("journey.report")} — ${route.name}`,
      `${j.totalWalked} km · ${done.length}/${route.stages.length} ${t("common.stages").toLowerCase()} · +${ascent} m`,
      ...done.map((c) => { const s = getStage(c.stage)!; return `${s.number}. ${s.fromName} → ${s.toName} (${c.distanceKm} km)`; }),
      "— Camino+",
    ];
    shareText(lines.join("\n"), t("journey.report"));
  };

  return (
    <Page>
      <AppHeader title={t("journey.report")} />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        <View style={styles.cover}>
          <Logo size={18} inverse />
          <Text variant="h2" tone="white">{profile.name || route.name}</Text>
          <Text variant="bodySm" style={{ color: color.onDarkMuted }}>{route.name}{first && last ? ` · ${fmt(first)} – ${fmt(last)}` : ""}</Text>
          <ProgressBar value={j.totalPct} label={t("journey.ofCamino", { pct: Math.round(j.totalPct) })} inverse />
          <Text variant="caption" style={{ color: color.onDarkMuted }}>{t("journey.walked", { km: `${j.totalWalked} km` })} {t("journey.ofCamino", { pct: Math.round(j.totalPct) })}</Text>
        </View>

        <Card style={styles.stats}>
          <Stat value={`${j.totalWalked}`} label="km" align="center" emphasis />
          <Stat value={`${done.length}`} label={t("journey.stagesDone")} align="center" emphasis />
          <Stat value={`+${ascent}`} label={`${t("journey.ascent")} (m)`} align="center" emphasis />
        </Card>
        <Card style={styles.stats}>
          <Stat value={hasTime ? formatDuration(activeMin) : "—"} label={t("journey.time")} align="center" />
          <Stat value={`${journal.length}`} label={t("journey.journal")} align="center" />
          <Stat value={`${stamps.length}`} label={t("credential.stamps")} align="center" />
        </Card>

        <SectionTitle title={t("journey.route")} />
        <Card padded={false}>
          {done.map((c) => {
            const s = getStage(c.stage)!;
            return (
              <View key={c.stage} style={styles.row}>
                <Icons.done size={20} color={color.success} />
                <View style={{ flex: 1 }}>
                  <Text variant="label">{s.number}. {s.fromName} → {s.toName}</Text>
                  <Text variant="caption" tone="textSecondary">{new Date(c.finishedAt).toLocaleDateString(intl, { day: "numeric", month: "short" })} · {c.distanceKm} km{c.activeMin != null ? ` · ${formatDuration(c.activeMin)}` : ""}</Text>
                </View>
              </View>
            );
          })}
        </Card>

        <Button label={t("common.share")} icon={<Icons.share size={18} color={color.primaryForeground} />} onPress={share} disabled={!done.length} block />
      </Screen>
    </Page>
  );
}

const styles = StyleSheet.create({
  cover: { backgroundColor: color.surfaceDark, borderRadius: radius.xl, padding: space[5], gap: 10 },
  stats: { flexDirection: "row", justifyContent: "space-around" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: space[4], minHeight: 60, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.border },
});
