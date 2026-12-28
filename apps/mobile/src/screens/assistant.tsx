import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icons } from "@/components/icon";
import { AppHeader, Page } from "@/components/layout";
import { PoiRow } from "@/components/poi";
import { Badge, Button, Notice, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { useNow } from "@/hooks/use-now";
import { usePilgrim } from "@/store/pilgrim";
import { detectIntent, runIntent, type AssistantContext, type ToolAnswer } from "@/assistant/tools";
import { askRemote, remoteConfigured } from "@/assistant/remote";
import { alpha, color, MAX_CONTENT_WIDTH, radius, space } from "@/theme";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Relógio para os temporizadores da conversa (só usado em respostas a toques, nunca no render). */
const clock = () => Date.now();
const rand = (a: number, b: number) => a + Math.random() * (b - a);
/** Tempo de "escrita" de um balão: cerca de 50 caracteres por segundo, entre 0,8 s e 3 s. */
const typingMs = (text: string) => Math.min(3000, Math.max(800, 450 + text.length * 20));
/** Divide a resposta em balões (no máximo 3); as linhas de lista "•" ficam no balão anterior. */
function chunk(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split("\n").filter((l) => l.trim())) {
    if (line.trim().startsWith("•") && out.length) out[out.length - 1] += `\n${line}`;
    else out.push(line);
  }
  if (out.length > 3) out.splice(2, out.length - 2, out.slice(2).join("\n"));
  return out.length ? out : [text];
}

type Msg = { id: string; role: "user" | "assistant"; text: string; answer?: ToolAnswer };

export function AssistantScreen() {
  const { t, intl } = useT();
  const insets = useSafeAreaInsets();
  const j = useJourney();
  const profile = usePilgrim((s) => s.profile);
  const last = usePilgrim((s) => s.lastLocation);
  const now = useNow();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const ctx: AssistantContext = {
    stageNumber: j.stage.number, doneInStageKm: j.doneInStageKm,
    location: last && now - last.at < 60 * 60 * 1000 ? { lon: last.lon, lat: last.lat } : null,
    dailyKm: profile.dailyKm, pace: profile.pace, startDate: profile.startDate, intl,
  };

  const scrollSoon = () => setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);

  const ask = async (q: string) => {
    const text = q.trim();
    if (!text || busy) return;
    setInput("");
    const uid = clock().toString(36);
    setMsgs((m) => [...m, { id: uid, role: "user", text }]);
    setBusy(true);
    scrollSoon();
    const intent = detectIntent(text);
    const urgent = intent === "emergency"; // em emergência não há "teatro": responde logo
    const compute = (async (): Promise<ToolAnswer> => {
      if (intent === "emergency") return runIntent(intent, ctx, t);
      if (remoteConfigured()) return askRemote(text, ctx, profile.locale).catch(() => runIntent(intent, ctx, t));
      return runIntent(intent, ctx, t);
    })();
    if (!urgent) await wait(rand(550, 1000)); // lê a mensagem antes de começar a escrever
    setTyping(true);
    scrollSoon();
    const typingSince = clock();
    const answer = await compute;
    const parts = urgent ? [answer.text] : chunk(answer.text);
    for (let i = 0; i < parts.length; i++) {
      const last = i === parts.length - 1;
      if (!urgent) await wait(Math.max(350, typingMs(parts[i]) - (i === 0 ? clock() - typingSince : 0)));
      setMsgs((m) => [...m, { id: `${uid}a${i}`, role: "assistant", text: parts[i], answer: last ? answer : undefined }]);
      scrollSoon();
      if (!last) await wait(rand(350, 700)); // pausa curta antes do balão seguinte (os pontinhos continuam)
    }
    setTyping(false);
    setBusy(false);
  };

  const chips = [
    { q: t("assistant.chipWeather"), icon: <Icons.weather size={16} color={color.textPrimary} /> },
    { q: t("assistant.chipAdjust"), icon: <Icons.schedule size={16} color={color.textPrimary} /> },
    { q: t("assistant.chipVisit", { town: j.stage.toName }), icon: <Icons.heritage size={16} color={color.textPrimary} /> },
    { q: t("assistant.chipWater"), icon: <Icons.water size={16} color={color.textPrimary} /> },
    { q: t("assistant.chipPharmacy"), icon: <Icons.pharmacy size={16} color={color.textPrimary} /> },
    { q: t("assistant.chipSleep"), icon: <Icons.accommodation size={16} color={color.textPrimary} /> },
  ];

  return (
    <Page>
      <AppHeader title={t("assistant.title")} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView ref={scroll} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {msgs.length === 0 ? <MascotHero /> : null}
          <Bubble role="assistant"><Text variant="bodySm" tone="textPrimary">{t("assistant.intro")}</Text></Bubble>

          {msgs.map((m) => (
            <Bubble key={m.id} role={m.role}>
              <Text variant="bodySm" style={{ color: m.role === "user" ? color.white : color.textPrimary }}>{m.text}</Text>
              {m.answer?.emergency ? (
                <Button label={t("sos.call112")} variant="danger" icon={<Icons.call size={18} color={color.white} />} onPress={() => Linking.openURL("tel:112")} style={{ marginTop: 10 }} block />
              ) : null}
              {m.answer?.items?.length ? (
                <View style={styles.items}>{m.answer.items.map((it) => <PoiRow key={it.poi.id} poi={it.poi} distanceM={it.distanceM} />)}</View>
              ) : null}
              {m.answer && m.role === "assistant" && !m.answer.chat && (m.answer.sources.length > 0 || m.answer.confidence === "low") ? (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8, alignItems: "center" }}>
                  {m.answer.sources.map((s) => (
                    <Text key={s.label} variant="micro" tone="secondary" style={{ textTransform: "none", fontSize: 10.5 }} onPress={s.url ? () => Linking.openURL(s.url!) : undefined}>↗ {s.label}</Text>
                  ))}
                  {m.answer.confidence === "low" ? <Badge label={`${t("assistant.uncertainty")}: ▼`} tone="warning" /> : null}
                </View>
              ) : null}
            </Bubble>
          ))}
          {typing ? <TypingBubble label={t("assistant.typing")} /> : null}

          <View style={{ gap: 8, marginTop: 4 }}>
            {chips.map((c) => (
              <Pressable key={c.q} accessibilityRole="button" onPress={() => ask(c.q)} style={({ pressed }) => [styles.chip, pressed && { backgroundColor: color.surfaceSecondary }]}>
                {c.icon}
                <Text variant="label" tone="textPrimary">{c.q}</Text>
              </Pressable>
            ))}
          </View>
          <Text variant="caption" tone="textSecondary" style={{ marginTop: 6 }}>{t("assistant.disclaimer")}</Text>
        </ScrollView>

        <View style={[styles.composer, { paddingBottom: insets.bottom + 10 }]}>
          <View style={styles.inputWrap}>
            <Icons.route size={18} color={color.textPlaceholder} />
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={t("assistant.placeholder")}
              placeholderTextColor={color.textPlaceholder}
              accessibilityLabel={t("assistant.placeholder")}
              style={styles.input}
              returnKeyType="send"
              onSubmitEditing={() => ask(input)}
              maxLength={500}
            />
            <Pressable accessibilityRole="button" accessibilityLabel={t("assistant.send")} onPress={() => ask(input)} disabled={!input.trim() || busy} style={[styles.send, (!input.trim() || busy) && { opacity: 0.45 }]}>
              <Icons.arrowUp size={20} color={color.primaryForeground} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Page>
  );
}

/** Cartão de apresentação do Tio Santiago: fundo claro e quente, nome à esquerda, mascote de corpo inteiro à direita. */
function MascotHero() {
  const { t } = useT();
  const [w, setW] = useState(0);
  const imgH = 252;
  const imgW = imgH / 1.5;
  return (
    <View style={styles.hero} onLayout={(e) => setW(Math.round(e.nativeEvent.layout.width))} accessible accessibilityLabel={`${t("assistant.name")}. ${t("assistant.tagline")}`}>
      {w > 0 ? <View style={[styles.sun, { right: imgW * 0.5 - 120 + 10 }]} /> : null}
      {w > 0 ? (
        <Image
          source={require("../../assets/images/mascote-trilha.png")}
          style={{ position: "absolute", right: 10, bottom: 0, width: imgW, height: imgH }}
          resizeMode="contain" accessibilityIgnoresInvertColors
        />
      ) : null}
      <View style={styles.heroText}>
        <Text variant="h2" tone="textPrimary" accessibilityRole="header" numberOfLines={2}>{t("assistant.name")}</Text>
        <Text variant="bodySm" tone="earth" style={{ marginTop: 4, fontFamily: "AtkinsonHyperlegibleNext_700Bold" }}>{t("assistant.tagline")}</Text>
        <View style={styles.trustRow}>
          <Icons.done size={15} color={color.success} weight="fill" />
          <Text variant="caption" tone="textSecondary" style={{ flex: 1 }}>{t("assistant.trust")}</Text>
        </View>
      </View>
    </View>
  );
}

/** Entrada suave de cada balão (sobe 8 px e aparece), como numa conversa a sério. */
function FadeIn({ children, style }: { children: React.ReactNode; style?: React.ComponentProps<typeof Animated.View>["style"] }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 240, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== "web" }).start(); }, [v]);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }]}>{children}</Animated.View>;
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  if (role === "user") return <FadeIn style={styles.user}>{children}</FadeIn>;
  return (
    <FadeIn style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
      <Image source={require("../../assets/images/tio-santiago-avatar.png")} style={styles.avatar} accessibilityIgnoresInvertColors />
      <View style={styles.bot}>{children}</View>
    </FadeIn>
  );
}

/** "A escrever…": três pontinhos que saltam em sequência. */
function TypingBubble({ label }: { label: string }) {
  const [dots] = useState(() => [0, 1, 2].map(() => new Animated.Value(0.3)));
  useEffect(() => {
    const native = Platform.OS !== "web";
    const loops = dots.map((d, i) => Animated.loop(Animated.sequence([
      Animated.delay(i * 150),
      Animated.timing(d, { toValue: 1, duration: 300, useNativeDriver: native }),
      Animated.timing(d, { toValue: 0.3, duration: 300, useNativeDriver: native }),
      Animated.delay((2 - i) * 150),
    ])));
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [dots]);
  return (
    <FadeIn style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
      <Image source={require("../../assets/images/tio-santiago-avatar.png")} style={styles.avatar} accessibilityIgnoresInvertColors />
      <View style={[styles.bot, { flex: 0, flexGrow: 0, flexDirection: "row", gap: 5, alignItems: "center", paddingVertical: 17, paddingHorizontal: 18 }]} accessibilityLabel={label} accessibilityLiveRegion="polite">
        {dots.map((d, i) => (
          <Animated.View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color.textPlaceholder, opacity: d, transform: [{ translateY: d.interpolate({ inputRange: [0.3, 1], outputRange: [0, -3] }) }] }} />
        ))}
      </View>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  body: { padding: space[4], gap: 12, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
  user: { alignSelf: "flex-end", maxWidth: "82%", backgroundColor: color.secondary, borderRadius: 16, borderBottomRightRadius: 5, paddingHorizontal: 14, paddingVertical: 10 },
  bot: { flex: 1, backgroundColor: color.white, borderRadius: 16, borderTopLeftRadius: 5, paddingHorizontal: 14, paddingVertical: 11, borderWidth: StyleSheet.hairlineWidth, borderColor: color.border },
  hero: { height: 252, borderRadius: radius.xl, overflow: "hidden", justifyContent: "center", backgroundColor: color.earthSoft, borderWidth: 1, borderColor: alpha(color.earth, 0.22) },
  heroText: { width: "56%", paddingLeft: space[4], paddingVertical: space[3] },
  sun: { position: "absolute", bottom: 14, width: 240, height: 240, borderRadius: 120, backgroundColor: alpha(color.primary, 0.3) },
  trustRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12, paddingRight: 4 },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  items: { marginTop: 8, marginHorizontal: -14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border },
  chip: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", minHeight: 40, paddingHorizontal: 14, borderRadius: radius.full, borderWidth: 1, borderColor: color.borderStrong, backgroundColor: color.white },
  composer: { paddingHorizontal: space[3], paddingTop: 10, backgroundColor: color.white, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border },
  inputWrap: { flexDirection: "row", alignItems: "center", gap: 8, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center", backgroundColor: color.background, borderRadius: radius.full, paddingLeft: 14, paddingRight: 5, minHeight: 50, borderWidth: 1, borderColor: color.border },
  input: { flex: 1, fontSize: 16, fontFamily: "AtkinsonHyperlegibleNext_400Regular", color: color.textPrimary, paddingVertical: 10 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.primary, alignItems: "center", justifyContent: "center" },
});
