import { useMemo, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import { formatDuration, formatKm, route } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { ShellMark } from "@/components/shell";
import { Badge, Button, Card, EmptyState, Field, ProgressBar, Segmented, Stat, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim, type Mood } from "@/store/pilgrim";
import { alpha, color, radius, space } from "@/theme";

type Tab = "route" | "journal" | "photos";

const MOOD_COLOR: Record<Mood, string> = { great: color.success, good: color.secondary, tired: color.primary, hard: color.danger };

export function JourneyScreen() {
  const { t } = useT();
  const [tab, setTab] = useState<Tab>("route");
  return (
    <Page>
      <AppHeader title={t("journey.title")} back={false} />
      <Screen withTabBar contentStyle={{ padding: space[4], gap: space[4] }}>
        <Hero />
        <Segmented<Tab>
          label={t("journey.title")}
          value={tab}
          onChange={setTab}
          tabs={[{ value: "route", label: t("journey.route") }, { value: "journal", label: t("journey.journal") }, { value: "photos", label: t("journey.photos") }]}
        />
        {tab === "route" ? <RouteTimeline /> : tab === "journal" ? <Journal /> : <EmptyState icon={<Icons.camera size={24} color={color.secondary} />} title={t("journey.emptyPhotos")} body={t("journey.emptyPhotosBody")} />}
      </Screen>
    </Page>
  );
}


/** Resumo da jornada: km percorridos em grande, progresso e números-chave num só olhar. */
function Hero() {
  const { t, intl } = useT();
  const j = useJourney();
  const completed = usePilgrim((s) => s.journey.completed);
  const doneSet = new Set(completed.map((c) => c.stage));
  const totalMin = completed.reduce((a, c) => a + (c.activeMin ?? 0), 0);
  const ascent = route.stages.filter((s) => doneSet.has(s.number)).reduce((a, s) => a + (s.ascentM ?? 0), 0);
  return (
    <View style={styles.hero}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View style={styles.heroMark}><ShellMark size={34} /></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="micro" tone="onDarkMuted" numberOfLines={1} style={{ letterSpacing: 0.6 }}>{route.name}</Text>
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
            <Text variant="h1" tone="white" style={{ fontSize: 36, lineHeight: 42 }}>{formatKm(j.totalWalked, intl)}</Text>
            <Text variant="caption" tone="onDarkMuted">/ {formatKm(route.distanceKm, intl)}</Text>
          </View>
        </View>
      </View>
      <View style={{ marginTop: 14 }}><ProgressBar value={j.totalPct} label={t("journey.walked", { km: formatKm(j.totalWalked, intl) })} height={10} inverse /></View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
        <Text variant="caption" tone="onDarkMuted">{Math.round(j.totalPct)}%</Text>
        <Text variant="caption" tone="onDarkMuted">{t("journey.remaining", { km: formatKm(j.remainingTotal, intl) })}</Text>
      </View>
      <View style={styles.heroStats}>
        <Stat inverse value={`${doneSet.size}/${route.stages.length}`} label={t("journey.stagesDone")} />
        <View style={styles.heroDivider} />
        <Stat inverse value={totalMin ? formatDuration(totalMin) : "—"} label={t("journey.time")} />
        <View style={styles.heroDivider} />
        <Stat inverse value={`${ascent} m`} label={t("journey.ascent")} />
      </View>
    </View>
  );
}

/** Linha do tempo: etapa atual em foco, concluídas com visto. Em rotas longas mostra só a zona à volta da etapa atual. */
function RouteTimeline() {
  const { t, intl } = useT();
  const j = useJourney();
  const completed = usePilgrim((s) => s.journey.completed);
  const doneSet = new Set(completed.map((c) => c.stage));
  const [all, setAll] = useState(false);
  const total = route.towns.length;
  const currentTownIdx = j.status === "completed" ? total - 1 : j.stage.number; // índice do destino da etapa atual
  const from = all ? 0 : Math.max(0, currentTownIdx - 2);
  const to = all ? total : Math.min(total, currentTownIdx + 5);
  const behind = from, ahead = total - to;

  return (
    <View style={{ gap: space[4] }}>
      <Card padded={false} style={{ paddingVertical: 8, overflow: "hidden" }}>
        {behind > 0 ? <Text variant="caption" tone="textSecondary" style={styles.fold}>{t("journey.stagesBehind", { n: behind })}</Text> : null}
        {route.towns.slice(from, to).map((town, k) => {
          const i = from + k;
          const reached = i === 0 ? j.status !== "planning" || doneSet.size > 0 : doneSet.has(i);
          const isCurrent = i === currentTownIdx && j.status !== "completed";
          const last = i === total - 1;
          const stageTo = route.stages.find((s) => s.to === town.id);
          return (
            <Pressable
              key={town.id}
              accessibilityRole="button"
              accessibilityLabel={`${town.name}, ${formatKm(town.km, intl)}${isCurrent ? `, ${t("journey.current")}` : ""}`}
              onPress={() => stageTo && router.push(`/etapa/${stageTo.number}`)}
              style={({ pressed }) => [styles.tlRow, isCurrent && styles.tlRowCurrent, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.tlRail}>
                <View style={[styles.tlLine, { opacity: i === 0 ? 0 : 1, backgroundColor: reached || isCurrent ? color.success : color.border }]} />
                {isCurrent ? (
                  <View style={styles.tlCurrent}><View style={styles.tlCurrentInner} /></View>
                ) : reached ? (
                  <View style={styles.tlDone}><Icons.check size={11} color={color.white} /></View>
                ) : (
                  <View style={[styles.tlDot, { borderColor: color.textPlaceholder }]} />
                )}
                <View style={[styles.tlLine, { opacity: last ? 0 : 1, backgroundColor: reached && doneSet.has(i + 1) ? color.success : color.border }]} />
              </View>
              <View style={{ flex: 1, paddingVertical: 9, minWidth: 0 }}>
                <Text variant="h6" tone={reached || isCurrent ? "textPrimary" : "textSecondary"} numberOfLines={1}>{town.name}</Text>
                <Text variant="caption" tone="textSecondary" numberOfLines={1}>
                  {i === 0 ? t("journey.start") : t("journey.legKm", { n: i, km: formatKm(stageTo?.distanceKm ?? 0, intl) })}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end", justifyContent: "center", gap: 3, paddingLeft: 8 }}>
                <Text variant="label" tone={reached || isCurrent ? "textPrimary" : "textSecondary"} style={{ fontVariant: ["tabular-nums"] }}>{formatKm(town.km, intl)}</Text>
                {isCurrent ? <Badge label={t("journey.current")} tone="brand" /> : reached && i > 0 ? <Badge label={t("journey.stageDone")} tone="success" /> : null}
              </View>
            </Pressable>
          );
        })}
        {ahead > 0 ? <Text variant="caption" tone="textSecondary" style={styles.fold}>{t("journey.stagesAhead", { n: ahead })}</Text> : null}
        {total > 8 ? (
          <Pressable accessibilityRole="button" onPress={() => setAll((v) => !v)} style={styles.foldBtn}>
            <Text variant="label" tone="secondary">{all ? t("journey.showLess") : t("journey.showAllStages")}</Text>
            <View style={{ transform: [{ rotate: all ? "180deg" : "0deg" }] }}><Icons.chevronDown size={16} color={color.secondary} /></View>
          </Pressable>
        ) : null}
      </Card>

      <Card>
        <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
          <View style={styles.reportIcon}><Icons.document size={22} color={color.secondary} /></View>
          <View style={{ flex: 1 }}>
            <Text variant="h5" tone="textPrimary">{t("journey.report")}</Text>
            <Text variant="caption" tone="textSecondary">{t("journey.reportBody")}</Text>
          </View>
        </View>
        <Button label={t("journey.generateReport")} variant="secondary" style={{ marginTop: 12 }} onPress={() => router.push("/relatorio")} disabled={doneSet.size === 0} block />
      </Card>
    </View>
  );
}

function Journal() {
  const { t, intl } = useT();
  const entries = usePilgrim((s) => s.journal);
  const add = usePilgrim((s) => s.addJournal);
  const remove = usePilgrim((s) => s.removeJournal);
  const stage = usePilgrim((s) => s.journey.currentStage);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const moods: { v: Mood; l: string }[] = useMemo(() => [{ v: "great", l: t("journey.moodGreat") }, { v: "good", l: t("journey.moodGood") }, { v: "tired", l: t("journey.moodTired") }, { v: "hard", l: t("journey.moodHard") }], [t]);

  const save = () => {
    if (!body.trim() && !title.trim()) return;
    add({ stage, title: title.trim(), body: body.trim(), mood });
    setTitle(""); setBody(""); setMood(null); setOpen(false);
  };
  const confirmRemove = (id: string) => {
    if (Platform.OS === "web") { if (window.confirm(t("common.delete") + "?")) remove(id); return; }
    Alert.alert(t("common.delete") + "?", undefined, [{ text: t("common.cancel"), style: "cancel" }, { text: t("common.delete"), style: "destructive", onPress: () => remove(id) }]);
  };

  return (
    <View style={{ gap: space[3] }}>
      {open ? (
        <Card style={{ gap: 12 }}>
          <Field label={t("journey.entryTitle")} value={title} onChangeText={setTitle} maxLength={80} />
          <Field label={t("journey.entryBody")} value={body} onChangeText={setBody} multiline maxLength={4000} />
          <Text variant="label" tone="textPrimary">{t("journey.mood")}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {moods.map((m) => (
              <Pressable key={m.v} accessibilityRole="radio" accessibilityState={{ checked: mood === m.v }} onPress={() => setMood(mood === m.v ? null : m.v)} style={[styles.mood, mood === m.v && { backgroundColor: color.secondary, borderColor: color.secondary }]}>
                <Text variant="label" style={{ color: mood === m.v ? color.white : color.textPrimary }}>{m.l}</Text>
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button label={t("common.cancel")} variant="ghost" onPress={() => setOpen(false)} style={{ flex: 1 }} />
            <Button label={t("common.save")} onPress={save} style={{ flex: 1 }} disabled={!body.trim() && !title.trim()} />
          </View>
        </Card>
      ) : (
        <Button label={t("journey.newEntry")} icon={<Icons.add size={18} color={color.primaryForeground} />} onPress={() => setOpen(true)} block />
      )}
      {entries.length === 0 && !open ? (
        <EmptyState icon={<Icons.diary size={24} color={color.secondary} />} title={t("journey.emptyJournal")} body={t("journey.emptyJournalBody")} />
      ) : (
        entries.map((e) => {
          const d = new Date(e.createdAt);
          const tone = e.mood ? MOOD_COLOR[e.mood] : color.border;
          return (
            <View key={e.id} style={styles.entry}>
              <View style={styles.entryDate}>
                <Text variant="h3" tone="textPrimary" style={{ lineHeight: 30 }}>{d.getDate()}</Text>
                <Text variant="micro" tone="textSecondary">{d.toLocaleDateString(intl, { month: "short" })}</Text>
              </View>
              <View style={[styles.entryCard, { borderLeftColor: tone }]}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  {e.stage ? <Badge label={`${t("common.stage")} ${e.stage}`} tone="brand" /> : null}
                  {e.mood ? <View style={[styles.moodTag, { backgroundColor: `${tone}1F` }]}><View style={[styles.moodDot, { backgroundColor: tone }]} /><Text variant="micro" style={{ color: color.textPrimary, textTransform: "none" }}>{moods.find((m) => m.v === e.mood)?.l}</Text></View> : null}
                  <Text variant="caption" tone="textSecondary" style={{ flex: 1 }}>{d.toLocaleTimeString(intl, { hour: "2-digit", minute: "2-digit" })}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={t("common.delete")} onPress={() => confirmRemove(e.id)} hitSlop={10} style={{ padding: 4 }}>
                    <Icons.delete size={17} color={color.textPlaceholder} />
                  </Pressable>
                </View>
                {e.title ? <Text variant="h5" tone="textPrimary" style={{ marginTop: 8 }}>{e.title}</Text> : null}
                {e.body ? <Text variant="editorial" tone="textPrimary" style={{ marginTop: 6, fontSize: 16, lineHeight: 25 }}>{e.body}</Text> : null}
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, padding: 18, backgroundColor: color.surfaceDark },
  heroMark: { width: 52, height: 52, borderRadius: 16, backgroundColor: alpha(color.white, 0.12), alignItems: "center", justifyContent: "center" },
  heroStats: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: alpha(color.white, 0.22) },
  heroDivider: { width: StyleSheet.hairlineWidth, alignSelf: "stretch", backgroundColor: alpha(color.white, 0.22) },
  tlRow: { flexDirection: "row", alignItems: "stretch", paddingHorizontal: 14, minHeight: 56 },
  tlRowCurrent: { backgroundColor: color.surfaceSecondary },
  tlRail: { width: 28, alignItems: "center", marginRight: 10 },
  tlLine: { width: 2.5, flex: 1, borderRadius: 2 },
  tlDot: { width: 15, height: 15, borderRadius: 8, borderWidth: 3, backgroundColor: color.white },
  tlDone: { width: 18, height: 18, borderRadius: 9, backgroundColor: color.success, alignItems: "center", justifyContent: "center" },
  tlCurrent: { width: 26, height: 26, borderRadius: 13, backgroundColor: color.primary, alignItems: "center", justifyContent: "center", marginVertical: -4, borderWidth: 4, borderColor: alpha(color.primary, 0.28) },
  tlCurrentInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.white, borderWidth: 2.5, borderColor: color.surfaceDark },
  fold: { textAlign: "center", paddingVertical: 8 },
  foldBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border, marginTop: 4 },
  reportIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: color.surfaceSecondary, alignItems: "center", justifyContent: "center" },
  mood: { height: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: color.border, backgroundColor: color.white, justifyContent: "center" },
  entry: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  entryDate: { width: 44, alignItems: "center", paddingTop: 12 },
  entryCard: { flex: 1, minWidth: 0, backgroundColor: color.white, borderRadius: radius.md, borderLeftWidth: 4, padding: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: color.border },
  moodTag: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  moodDot: { width: 7, height: 7, borderRadius: 4 },
});
