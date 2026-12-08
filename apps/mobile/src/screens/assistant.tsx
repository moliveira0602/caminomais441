import { useRef, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icons } from "@/components/icon";
import { AppHeader, Page } from "@/components/layout";
import { ShellMark } from "@/components/shell";
import { PoiRow } from "@/components/poi";
import { Badge, Button, Notice, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim } from "@/store/pilgrim";
import { detectIntent, runIntent, type AssistantContext, type ToolAnswer } from "@/assistant/tools";
import { askRemote, remoteConfigured } from "@/assistant/remote";
import { color, MAX_CONTENT_WIDTH, radius, space } from "@/theme";

type Msg = { id: string; role: "user" | "assistant"; text: string; answer?: ToolAnswer };

export function AssistantScreen() {
  const { t, intl } = useT();
  const insets = useSafeAreaInsets();
  const j = useJourney();
  const profile = usePilgrim((s) => s.profile);
  const last = usePilgrim((s) => s.lastLocation);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const ctx: AssistantContext = {
    stageNumber: j.stage.number, doneInStageKm: j.doneInStageKm,
    location: last && Date.now() - last.at < 60 * 60 * 1000 ? { lon: last.lon, lat: last.lat } : null,
    dailyKm: profile.dailyKm, pace: profile.pace, startDate: profile.startDate, intl,
  };

  const ask = async (q: string) => {
    const text = q.trim();
    if (!text || busy) return;
    setInput("");
    const uid = Date.now().toString(36);
    setMsgs((m) => [...m, { id: uid, role: "user", text }]);
    setBusy(true);
    let answer: ToolAnswer;
    const intent = detectIntent(text);
    if (intent === "emergency") answer = await runIntent(intent, ctx, t);
    else if (remoteConfigured()) answer = await askRemote(text, ctx, profile.locale).catch(() => runIntent(intent, ctx, t));
    else answer = await runIntent(intent, ctx, t);
    setMsgs((m) => [...m, { id: uid + "a", role: "assistant", text: answer.text, answer }]);
    setBusy(false);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
  };

  const chips = [
    { q: t("assistant.chipWeather"), icon: <Icons.weather size={16} color={color.navy900} /> },
    { q: t("assistant.chipAdjust"), icon: <Icons.schedule size={16} color={color.navy900} /> },
    { q: t("assistant.chipVisit", { town: j.stage.toName }), icon: <Icons.heritage size={16} color={color.navy900} /> },
    { q: t("assistant.chipWater"), icon: <Icons.water size={16} color={color.navy900} /> },
    { q: t("assistant.chipPharmacy"), icon: <Icons.pharmacy size={16} color={color.navy900} /> },
    { q: t("assistant.chipSleep"), icon: <Icons.accommodation size={16} color={color.navy900} /> },
  ];

  return (
    <Page>
      <AppHeader title={t("assistant.title")} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView ref={scroll} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Bubble role="assistant"><Text variant="bodySm" tone="ink">{t("assistant.intro")}</Text></Bubble>
          {!remoteConfigured() ? <Notice tone="neutral">{t("assistant.notConfigured")}</Notice> : null}

          {msgs.map((m) => (
            <Bubble key={m.id} role={m.role}>
              <Text variant="bodySm" style={{ color: m.role === "user" ? "#fff" : color.ink }}>{m.text}</Text>
              {m.answer?.emergency ? (
                <Button label={t("sos.call112")} variant="danger" icon={<Icons.call size={18} color="#fff" />} onPress={() => Linking.openURL("tel:112")} style={{ marginTop: 10 }} block />
              ) : null}
              {m.answer?.items?.length ? (
                <View style={styles.items}>{m.answer.items.map((it) => <PoiRow key={it.poi.id} poi={it.poi} distanceM={it.distanceM} />)}</View>
              ) : null}
              {m.answer && m.role === "assistant" && (m.answer.sources.length || m.answer.confidence) ? (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8, alignItems: "center" }}>
                  {m.answer.sources.map((s) => (
                    <Text key={s.label} variant="micro" tone="blue600" style={{ textTransform: "none", fontSize: 10.5 }} onPress={s.url ? () => Linking.openURL(s.url!) : undefined}>↗ {s.label}</Text>
                  ))}
                  <Badge label={`${t("assistant.uncertainty")}: ${m.answer.confidence === "high" ? "▲" : m.answer.confidence === "medium" ? "■" : "▼"}`} tone={m.answer.confidence === "high" ? "success" : m.answer.confidence === "medium" ? "blue" : "warning"} />
                </View>
              ) : null}
            </Bubble>
          ))}
          {busy ? <Bubble role="assistant"><Text variant="caption" tone="muted">{t("assistant.thinking")}</Text></Bubble> : null}

          <View style={{ gap: 8, marginTop: 4 }}>
            {chips.map((c) => (
              <Pressable key={c.q} accessibilityRole="button" onPress={() => ask(c.q)} style={({ pressed }) => [styles.chip, pressed && { backgroundColor: color.blue50 }]}>
                {c.icon}
                <Text variant="label" tone="navy900">{c.q}</Text>
              </Pressable>
            ))}
          </View>
          <Text variant="caption" tone="muted" style={{ marginTop: 6 }}>{t("assistant.disclaimer")}</Text>
        </ScrollView>

        <View style={[styles.composer, { paddingBottom: insets.bottom + 10 }]}>
          <View style={styles.inputWrap}>
            <Icons.route size={18} color={color.neutral400} />
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={t("assistant.placeholder")}
              placeholderTextColor={color.neutral400}
              accessibilityLabel={t("assistant.placeholder")}
              style={styles.input}
              returnKeyType="send"
              onSubmitEditing={() => ask(input)}
              maxLength={500}
            />
            <Pressable accessibilityRole="button" accessibilityLabel={t("assistant.send")} onPress={() => ask(input)} disabled={!input.trim() || busy} style={[styles.send, (!input.trim() || busy) && { opacity: 0.45 }]}>
              <Icons.send size={18} color="#fff" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Page>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  if (role === "user") return <View style={styles.user}>{children}</View>;
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
      <View style={styles.avatar}><ShellMark size={20} /></View>
      <View style={styles.bot}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: space[4], gap: 12, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
  user: { alignSelf: "flex-end", maxWidth: "82%", backgroundColor: color.blue600, borderRadius: 16, borderBottomRightRadius: 5, paddingHorizontal: 14, paddingVertical: 10 },
  bot: { flex: 1, backgroundColor: "#fff", borderRadius: 16, borderTopLeftRadius: 5, paddingHorizontal: 14, paddingVertical: 11, borderWidth: StyleSheet.hairlineWidth, borderColor: color.line },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: color.navy900, alignItems: "center", justifyContent: "center" },
  items: { marginTop: 8, marginHorizontal: -14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  chip: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", minHeight: 40, paddingHorizontal: 14, borderRadius: radius.full, borderWidth: 1, borderColor: color.lineStrong, backgroundColor: "#fff" },
  composer: { paddingHorizontal: space[3], paddingTop: 10, backgroundColor: "#fff", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 8, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center", backgroundColor: color.canvas, borderRadius: radius.full, paddingLeft: 14, paddingRight: 5, minHeight: 50, borderWidth: 1, borderColor: color.line },
  input: { flex: 1, fontSize: 16, fontFamily: "Inter_400Regular", color: color.ink, paddingVertical: 10 },
  send: { width: 40, height: 40, borderRadius: 20, backgroundColor: color.blue600, alignItems: "center", justifyContent: "center" },
});
