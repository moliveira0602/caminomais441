import { useMemo, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import { formatDuration, formatKm, route } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { ShellMark } from "@/components/shell";
import { Button, Card, EmptyState, Field, ProgressBar, Segmented, Stat, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim, type Mood } from "@/store/pilgrim";
import { color, space } from "@/theme";

type Tab = "route" | "journal" | "photos";

export function JourneyScreen() {
  const { t } = useT();
  const [tab, setTab] = useState<Tab>("route");
  return (
    <Page>
      <AppHeader title={t("journey.title")} back={false} />
      <Screen withTabBar contentStyle={{ padding: space[4], gap: space[4] }}>
        <Segmented<Tab>
          label={t("journey.title")}
          value={tab}
          onChange={setTab}
          tabs={[{ value: "route", label: t("journey.route") }, { value: "journal", label: t("journey.journal") }, { value: "photos", label: t("journey.photos") }]}
        />
        {tab === "route" ? <RouteTimeline /> : tab === "journal" ? <Journal /> : <EmptyState icon={<Icons.camera size={24} color={color.blue600} />} title={t("journey.emptyPhotos")} body={t("journey.emptyPhotosBody")} />}
      </Screen>
    </Page>
  );
}

/** Timeline vertical (fiel ao ecrã 4): localidades de fim de etapa com km acumulado. */
function RouteTimeline() {
  const { t, intl } = useT();
  const j = useJourney();
  const completed = usePilgrim((s) => s.journey.completed);
  const doneSet = new Set(completed.map((c) => c.stage));
  const totalMin = completed.reduce((a, c) => a + (c.activeMin ?? 0), 0);
  const ascent = route.stages.filter((s) => doneSet.has(s.number)).reduce((a, s) => a + (s.ascentM ?? 0), 0);
  const currentTownIdx = j.status === "completed" ? route.towns.length - 1 : j.stage.number; // índice do destino da etapa atual

  return (
    <View style={{ gap: space[4] }}>
      <Card padded={false} style={{ paddingVertical: 8 }}>
        {route.towns.map((town, i) => {
          const reached = i === 0 ? j.status !== "planning" || doneSet.size > 0 : doneSet.has(i);
          const isCurrent = i === currentTownIdx && j.status !== "completed";
          const last = i === route.towns.length - 1;
          const stageTo = route.stages.find((s) => s.to === town.id);
          return (
            <Pressable
              key={town.id}
              accessibilityRole="button"
              accessibilityLabel={`${town.name}, ${formatKm(town.km, intl)}${isCurrent ? `, ${t("journey.current")}` : ""}`}
              onPress={() => stageTo && router.push(`/etapa/${stageTo.number}`)}
              style={styles.tlRow}
            >
              <View style={styles.tlRail}>
                <View style={[styles.tlLine, { opacity: i === 0 ? 0 : 1, backgroundColor: reached || isCurrent ? color.success : color.line }]} />
                {isCurrent ? (
                  <View style={styles.tlCurrent}><View style={styles.tlCurrentInner} /></View>
                ) : (
                  <View style={[styles.tlDot, reached ? { borderColor: color.success } : { borderColor: color.neutral400 }]} />
                )}
                <View style={[styles.tlLine, { opacity: last ? 0 : 1, backgroundColor: reached && doneSet.has(i + 1) ? color.success : color.line }]} />
              </View>
              <View style={{ flex: 1, paddingVertical: 7 }}>
                <Text variant="h6" tone={reached || isCurrent ? "navy900" : "muted"}>{town.name}</Text>
                <Text variant="caption" tone="muted">
                  {i === 0 ? `${t("journey.start")} · 0 km` : `${formatKm(town.km, intl)}${isCurrent ? ` · ${t("journey.current")}` : ""}`}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </Card>

      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <ShellMark size={40} />
          <View style={{ flex: 1 }}>
            <Text variant="h5" tone="navy900">{t("journey.walked", { km: formatKm(j.totalWalked, intl) })}</Text>
            <Text variant="caption" tone="muted">{t("journey.ofCamino", { pct: Math.round(j.totalPct) })}</Text>
          </View>
        </View>
        <View style={{ marginTop: 12 }}><ProgressBar value={j.totalPct} label={t("journey.walked", { km: formatKm(j.totalWalked, intl) })} height={9} /></View>
      </Card>

      <Card>
        <Text variant="h5" tone="navy900" style={{ marginBottom: 10 }}>{t("journey.stats")}</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Stat value={`${doneSet.size}/${route.stages.length}`} label={t("journey.stagesDone")} />
          <Stat value={totalMin ? formatDuration(totalMin) : "—"} label={t("journey.time")} />
          <Stat value={`${ascent} m`} label={t("journey.ascent")} />
        </View>
      </Card>

      <Card>
        <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
          <Icons.document size={24} color={color.blue600} />
          <View style={{ flex: 1 }}>
            <Text variant="h5" tone="navy900">{t("journey.report")}</Text>
            <Text variant="caption" tone="muted">{t("journey.reportBody")}</Text>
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
          <Text variant="label" tone="navy900">{t("journey.mood")}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {moods.map((m) => (
              <Pressable key={m.v} accessibilityRole="radio" accessibilityState={{ checked: mood === m.v }} onPress={() => setMood(mood === m.v ? null : m.v)} style={[styles.mood, mood === m.v && { backgroundColor: color.blue600, borderColor: color.blue600 }]}>
                <Text variant="label" style={{ color: mood === m.v ? "#fff" : color.navy900 }}>{m.l}</Text>
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button label={t("common.cancel")} variant="ghost" onPress={() => setOpen(false)} style={{ flex: 1 }} />
            <Button label={t("common.save")} onPress={save} style={{ flex: 1 }} disabled={!body.trim() && !title.trim()} />
          </View>
        </Card>
      ) : (
        <Button label={t("journey.newEntry")} icon={<Icons.add size={18} color="#fff" />} onPress={() => setOpen(true)} block />
      )}
      {entries.length === 0 && !open ? (
        <EmptyState icon={<Icons.diary size={24} color={color.blue600} />} title={t("journey.emptyJournal")} body={t("journey.emptyJournalBody")} />
      ) : (
        entries.map((e) => (
          <Card key={e.id}>
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Text variant="caption" tone="muted">
                  {new Date(e.createdAt).toLocaleDateString(intl, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  {e.stage ? ` · ${t("common.stage")} ${e.stage}` : ""}
                  {e.mood ? ` · ${moods.find((m) => m.v === e.mood)?.l}` : ""}
                </Text>
                {e.title ? <Text variant="h5" tone="navy900" style={{ marginTop: 2 }}>{e.title}</Text> : null}
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={t("common.delete")} onPress={() => confirmRemove(e.id)} hitSlop={10} style={{ padding: 4 }}>
                <Icons.delete size={18} color={color.neutral400} />
              </Pressable>
            </View>
            {e.body ? <Text variant="editorial" tone="inkSoft" style={{ marginTop: 6, fontSize: 16, lineHeight: 24 }}>{e.body}</Text> : null}
          </Card>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tlRow: { flexDirection: "row", alignItems: "stretch", paddingHorizontal: 14, minHeight: 50 },
  tlRail: { width: 28, alignItems: "center", marginRight: 10 },
  tlLine: { width: 2.5, flex: 1, borderRadius: 2 },
  tlDot: { width: 15, height: 15, borderRadius: 8, borderWidth: 3, backgroundColor: "#fff" },
  tlCurrent: { width: 24, height: 24, borderRadius: 12, backgroundColor: color.shell500, alignItems: "center", justifyContent: "center", marginVertical: -4 },
  tlCurrentInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#fff", borderWidth: 2.5, borderColor: color.navy900 },
  mood: { height: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: color.line, backgroundColor: "#fff", justifyContent: "center" },
});
