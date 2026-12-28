import { useEffect, useMemo, useState } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { Icons } from "@/components/icon";
import { GuideLogo } from "@/components/guide-logo";
import { ROUTE_CATALOG, localDate, buildPlan, formatKm, route, type AccommodationType } from "@camino/data";
import { Logo, ShellMark } from "@/components/shell";
import { Badge, Button, Field, IconButton, Text, ToggleChip } from "@/components/ui";
import { LOCALES, useT } from "@/i18n";
import { usePilgrim, type Experience } from "@/store/pilgrim";
import { photo } from "@/data/photos";
import { Reveal, Stagger } from "@/motion";
import { alpha, color, MAX_CONTENT_WIDTH, radius, space } from "@/theme";

const STEPS = ["welcome", "language", "route", "date", "experience", "distance", "lodging", "accessibility", "name", "ready"] as const;
type Step = (typeof STEPS)[number];

const LODGING: AccommodationType[] = ["albergue_public", "albergue_private", "hostel", "guest_house", "hotel", "rural"];
const ACCESS = ["mobility", "vision", "hearing", "diet", "medical"] as const;

function nextDates() {
  const out: string[] = [];
  const d = new Date();
  for (let i = 0; i < 120; i++) { const x = new Date(d); x.setDate(d.getDate() + i); out.push(localDate(x)); }
  return out;
}

export function Onboarding() {
  const { t, intl } = useT();
  const insets = useSafeAreaInsets();
  const profile = usePilgrim((s) => s.profile);
  const setProfile = usePilgrim((s) => s.setProfile);
  const selectRoute = usePilgrim((s) => s.selectRoute);
  const complete = usePilgrim((s) => s.completeOnboarding);
  const [step, setStep] = useState<Step>("welcome");
  const [walkingStage, setWalkingStage] = useState<number | null>(null);
  const [dateMode, setDateMode] = useState<"date" | "undecided" | "walking">(profile.startDate ? "date" : "undecided");
  const idx = STEPS.indexOf(step);
  const go = (d: 1 | -1) => setStep(STEPS[Math.max(0, Math.min(STEPS.length - 1, idx + d))]);

  const plan = useMemo(() => buildPlan({ dailyKm: profile.dailyKm, pace: profile.pace, startDate: profile.startDate }), [profile.dailyKm, profile.pace, profile.startDate, profile.routeId]);
  const dates = useMemo(() => nextDates(), []);

  const finish = () => {
    complete({ alreadyWalkingStage: dateMode === "walking" ? walkingStage ?? 1 : null });
    router.replace("/");
  };

  if (step === "welcome") return <Welcome onStart={() => setStep("language")} onExplore={() => { complete({}); router.replace("/"); }} />;

  return (
    <View style={{ flex: 1, backgroundColor: color.background }}>
      <StatusBar style="dark" />
      <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
        <IconButton label={t("common.back")} onPress={() => go(-1)}><Icons.back size={24} color={color.textPrimary} /></IconButton>
        <View style={{ flex: 1, paddingHorizontal: 8 }}>
          <View style={styles.dots} accessibilityLabel={t("onboarding.stepOf", { n: idx, total: STEPS.length - 1 })}>
            {STEPS.slice(1).map((s, i) => <View key={s} style={[styles.dot, i < idx && { backgroundColor: color.primary }]} />)}
          </View>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Reveal key={step} style={{ gap: 10 }}>
          {step === "language" && (
            <Section title={t("onboarding.languageTitle")}>
              {LOCALES.map((l) => (
                <ToggleChip key={l.code} label={l.native} selected={profile.locale === l.code} onPress={() => setProfile({ locale: l.code })} icon={<Text variant="label" tone="textSecondary" style={{ width: 26 }}>{l.code.toUpperCase()}</Text>} />
              ))}
            </Section>
          )}

          {step === "route" && (
            <Section title={t("onboarding.routeTitle")}>
              {ROUTE_CATALOG.map((r) => {
                const available = r.status === "available";
                return (
                  <Pressable
                    key={r.id}
                    disabled={!available}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: profile.routeId === r.id, disabled: !available }}
                    onPress={() => { void selectRoute(r.id); }}
                    style={[styles.option, profile.routeId === r.id && styles.optionOn, !available && { opacity: 0.55 }]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text variant="h5" tone="textPrimary">{r.name}</Text>
                      {r.from ? <Text variant="caption" tone="textSecondary">{r.from} → {r.to}{profile.routeId === r.id ? ` · ${formatKm(route.distanceKm, intl)} · ${route.stages.length} ${t("common.stages").toLowerCase()}` : r.approxKm ? ` · ${formatKm(r.approxKm, intl)}` : ""}</Text> : null}
                    </View>
                    <Badge label={available ? t("onboarding.routeAvailable") : r.status === "in_validation" ? t("onboarding.routeInValidation") : t("onboarding.routePlanned")} tone={available ? "success" : r.status === "in_validation" ? "warning" : "neutral"} />
                  </Pressable>
                );
              })}
              <Button label={t("discover.title")} variant="outline" icon={<Icons.locate size={18} color={color.secondary} />} onPress={() => router.push("/descobrir")} block />
            </Section>
          )}

          {step === "date" && (
            <Section title={t("onboarding.dateTitle")} body={t("onboarding.dateBody")}>
              <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
                {(["date", "undecided", "walking"] as const).map((m) => (
                  <Pressable key={m} accessibilityRole="radio" accessibilityState={{ checked: dateMode === m }} onPress={() => { setDateMode(m); if (m !== "date") setProfile({ startDate: null }); if (m === "date" && !profile.startDate) setProfile({ startDate: dates[7] }); }} style={[styles.pill, dateMode === m && styles.pillOn]}>
                    <Text variant="label" style={{ color: dateMode === m ? color.white : color.textPrimary }}>
                      {m === "date" ? t("onboarding.dateTitle").replace("?", "") : m === "undecided" ? t("onboarding.dateUndecided") : t("onboarding.alreadyWalking")}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {dateMode === "date" && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                  {dates.map((d) => {
                    const dt = new Date(d + "T00:00:00");
                    const on = profile.startDate === d;
                    return (
                      <Pressable key={d} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={dt.toLocaleDateString(intl, { dateStyle: "full" })} onPress={() => setProfile({ startDate: d })} style={[styles.dateCell, on && styles.optionOn]}>
                        <Text variant="micro" tone={on ? "secondaryStrong" : "textSecondary"} style={{ textTransform: "uppercase" }}>{dt.toLocaleDateString(intl, { weekday: "short" })}</Text>
                        <Text variant="h3" tone="textPrimary">{dt.getDate()}</Text>
                        <Text variant="caption" tone="textSecondary">{dt.toLocaleDateString(intl, { month: "short" })}</Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}
              {dateMode === "walking" && (
                <View style={{ gap: 8 }}>
                  <Text variant="h5" tone="textPrimary">{t("onboarding.whichStage")}</Text>
                  {route.stages.map((s) => (
                    <Pressable key={s.number} accessibilityRole="radio" accessibilityState={{ checked: walkingStage === s.number }} onPress={() => setWalkingStage(s.number)} style={[styles.option, { minHeight: 52 }, walkingStage === s.number && styles.optionOn]}>
                      <Text variant="label" tone="textSecondary" style={{ width: 28 }}>{s.number}</Text>
                      <Text variant="h6" tone="textPrimary" style={{ flex: 1 }}>{s.fromName} → {s.toName}</Text>
                      <Text variant="caption" tone="textSecondary">{formatKm(s.distanceKm, intl)}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </Section>
          )}

          {step === "experience" && (
            <Section title={t("onboarding.experienceTitle")}>
              {(["first", "some", "many"] as Experience[]).map((e) => (
                <ToggleChip key={e} label={t(`onboarding.exp${e === "first" ? "First" : e === "some" ? "Some" : "Many"}`)} selected={profile.experience === e} onPress={() => setProfile({ experience: e, dailyKm: e === "first" ? 20 : e === "some" ? 22 : 26 })} />
              ))}
            </Section>
          )}

          {step === "distance" && (
            <Section title={t("onboarding.distanceTitle")} body={t("onboarding.distanceBody")}>
              <View style={styles.stepper}>
                <IconButton label="−" tone="surface" onPress={() => setProfile({ dailyKm: Math.max(10, profile.dailyKm - 1) })}><Icons.remove size={20} color={color.textPrimary} /></IconButton>
                <View style={{ alignItems: "center", minWidth: 120 }} accessibilityLiveRegion="polite">
                  <Text variant="display" tone="textPrimary" style={{ fontVariant: ["tabular-nums"] }}>{profile.dailyKm}</Text>
                  <Text variant="label" tone="textSecondary">km / dia</Text>
                </View>
                <IconButton label="+" tone="surface" onPress={() => setProfile({ dailyKm: Math.min(45, profile.dailyKm + 1) })}><Icons.add size={20} color={color.textPrimary} /></IconButton>
              </View>
              <Text variant="h5" tone="textPrimary" style={{ marginTop: space[3] }}>{t("onboarding.paceTitle")}</Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {(["relaxed", "moderate", "brisk"] as const).map((p) => (
                  <Pressable key={p} accessibilityRole="radio" accessibilityState={{ checked: profile.pace === p }} onPress={() => setProfile({ pace: p })} style={[styles.pill, { flex: 1, alignItems: "center" }, profile.pace === p && styles.pillOn]}>
                    <Text variant="label" style={{ color: profile.pace === p ? color.white : color.textPrimary }}>{t(`onboarding.pace${p[0].toUpperCase()}${p.slice(1)}`)}</Text>
                  </Pressable>
                ))}
              </View>
            </Section>
          )}

          {step === "lodging" && (
            <Section title={t("onboarding.lodgingTitle")} body={t("onboarding.lodgingBody")}>
              {LODGING.map((l) => (
                <ToggleChip key={l} label={t(`lodging.${l}`)} selected={profile.lodging.includes(l)} onPress={() => setProfile({ lodging: profile.lodging.includes(l) ? profile.lodging.filter((x) => x !== l) : [...profile.lodging, l] })} icon={profile.lodging.includes(l) ? <Icons.check size={18} color={color.secondary} /> : <View style={{ width: 18 }} />} />
              ))}
            </Section>
          )}

          {step === "accessibility" && (
            <Section title={t("onboarding.accessibilityTitle")} body={t("onboarding.accessibilityBody")}>
              <ToggleChip label={t("onboarding.accNone")} selected={profile.accessibility.length === 0} onPress={() => setProfile({ accessibility: [] })} />
              {ACCESS.map((a) => (
                <ToggleChip key={a} label={t(`onboarding.acc${a[0].toUpperCase()}${a.slice(1)}`)} selected={profile.accessibility.includes(a)} onPress={() => setProfile({ accessibility: profile.accessibility.includes(a) ? profile.accessibility.filter((x) => x !== a) : [...profile.accessibility, a] })} />
              ))}
            </Section>
          )}

          {step === "name" && (
            <Section title={t("onboarding.nameTitle")} body={t("onboarding.nameBody")}>
              <Field value={profile.name} onChangeText={(v) => setProfile({ name: v.slice(0, 40) })} placeholder={t("onboarding.namePlaceholder")} autoComplete="given-name" textContentType="givenName" returnKeyType="next" onSubmitEditing={() => go(1)} />
            </Section>
          )}

          {step === "ready" && <Ready plan={plan} />}
          </Reveal>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <View style={{ width: "100%", maxWidth: MAX_CONTENT_WIDTH }}>
          {step === "ready" ? (
            <Button label={t("onboarding.enter")} size="lg" onPress={finish} block />
          ) : (
            <Button label={t("common.continue")} size="lg" onPress={() => go(1)} disabled={step === "date" && dateMode === "walking" && !walkingStage} block />
          )}
        </View>
      </View>
    </View>
  );
}

function Section({ title, body, children }: { title: string; body?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <Text variant="h1" tone="textPrimary" accessibilityRole="header">{title}</Text>
      {body ? <Text variant="body" tone="textSecondary" style={{ marginBottom: 6 }}>{body}</Text> : <View style={{ height: 6 }} />}
      {children}
    </View>
  );
}

function Welcome({ onStart, onExplore }: { onStart: () => void; onExplore: () => void }) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const p = photo("santiago-obradoiro");
  const [splash, setSplash] = useState(true);
  useEffect(() => { const id = setTimeout(() => setSplash(false), 900); return () => clearTimeout(id); }, []);
  if (splash) {
    return (
      <View style={{ flex: 1, backgroundColor: color.surfaceDark, alignItems: "center", justifyContent: "center" }}>
        <StatusBar style="light" />
        <ShellMark size={96} />
        <View style={{ height: 18 }} />
        <Logo size={34} inverse withIcon={false} />
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: color.surfaceDark }}>
      <StatusBar style="light" />
      <Image source={p.source} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} resizeMode="cover" accessibilityIgnoresInvertColors />
      <LinearGradient colors={[alpha(color.black, 0.45), alpha(color.black, 0), alpha(color.black, 0), alpha(color.surfaceDark, 0.82), color.surfaceDark]} locations={[0, 0.2, 0.42, 0.7, 0.92]} style={StyleSheet.absoluteFill} />
      <View style={{ paddingTop: insets.top + 18, paddingHorizontal: space[5] }}>
        <Logo size={24} inverse />
      </View>
      <View style={{ flex: 1 }} />
      <Stagger style={{ paddingHorizontal: space[5], paddingBottom: insets.bottom + 20, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" }}>
        <View style={{ width: 44, height: 4, borderRadius: 2, backgroundColor: color.primary, marginBottom: 16 }} />
        <Text variant="display" tone="white" accessibilityRole="header">{t("onboarding.welcomeTitle")}</Text>
        <Text variant="body" style={{ color: alpha(color.white, 0.88), marginTop: 10, fontSize: 16, lineHeight: 24 }}>{t("onboarding.welcomeBody")}</Text>
        <View style={{ gap: 10, marginTop: 26 }}>
          <Button label={t("onboarding.start")} variant="shell" size="lg" onPress={onStart} block />
          <Button label={t("onboarding.explore")} variant="glass" size="lg" onPress={onExplore} block />
        </View>
        {p.credit ? <Text variant="micro" style={{ color: alpha(color.white, 0.55), marginTop: 14, fontSize: 9.5 }} numberOfLines={1}>{t("common.photoCredit")}: {p.credit.author} · {p.credit.license}{p.credit.note?.includes("adaptada") ? ` · ${t("common.photoAdapted")}` : ""} · Wikimedia Commons</Text> : null}
      </Stagger>
    </View>
  );
}

function Ready({ plan }: { plan: ReturnType<typeof buildPlan> }) {
  const { t, intl } = useT();
  const [creating, setCreating] = useState(true);
  useEffect(() => { const id = setTimeout(() => setCreating(false), 700); return () => clearTimeout(id); }, []);
  const walkDays = plan.filter((d) => d.kind === "walk");
  if (creating) return <View style={{ alignItems: "center", paddingTop: 80, gap: 16 }}><ShellMark size={64} fill={color.earth} /><Text variant="h3" tone="textPrimary">{t("onboarding.creatingTitle")}</Text></View>;
  return (
    <View style={{ gap: 12 }}>
      <Text variant="h1" tone="textPrimary" accessibilityRole="header">{t("onboarding.readyTitle")}</Text>
      <Text variant="body" tone="textSecondary">{t("onboarding.readyBody", { days: walkDays.length, km: formatKm(route.distanceKm, intl), from: route.from, to: route.to })}</Text>
      <View style={{ backgroundColor: color.white, borderRadius: radius.lg, borderWidth: 1, borderColor: alpha(color.earth, 0.22), padding: 14, gap: 8, alignItems: "center" }}>
        <GuideLogo width={220} />
        <Text variant="bodySm" tone="textPrimary" align="center">{t("onboarding.guideNote")}</Text>
      </View>
      <View style={{ backgroundColor: color.white, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border, overflow: "hidden" }}>
        {walkDays.map((d, i) => (
          <View key={d.day} style={[{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 11 }, i > 0 && { borderTopWidth: 1, borderTopColor: color.border }]}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: i === 0 ? color.primary : color.surfaceSecondary, alignItems: "center", justifyContent: "center" }}>
              <Text variant="label" tone="textPrimary">{d.day}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="h6" tone="textPrimary">{d.fromName} → {d.toName}</Text>
              {d.date ? <Text variant="caption" tone="textSecondary">{new Date(d.date + "T00:00:00").toLocaleDateString(intl, { weekday: "short", day: "numeric", month: "short" })}</Text> : null}
            </View>
            <Text variant="label" tone="textPrimary">{formatKm(d.distanceKm, intl)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", paddingHorizontal: 6, paddingBottom: 6 },
  dots: { flexDirection: "row", gap: 4 },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: color.track },
  body: { padding: space[5], paddingTop: space[4], gap: 10, width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
  option: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 60, padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: color.border, backgroundColor: color.white },
  optionOn: { borderColor: color.secondary, backgroundColor: color.surfaceSecondary },
  pill: { height: 40, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: color.border, backgroundColor: color.white, justifyContent: "center" },
  pillOn: { backgroundColor: color.secondary, borderColor: color.secondary },
  dateCell: { width: 64, paddingVertical: 10, alignItems: "center", borderRadius: 12, borderWidth: 1.5, borderColor: color.border, backgroundColor: color.white },
  stepper: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 20, paddingVertical: 18, backgroundColor: color.white, borderRadius: radius.lg, borderWidth: 1, borderColor: color.border },
  footer: { paddingHorizontal: space[5], paddingTop: 10, backgroundColor: color.background, alignItems: "center", borderTopWidth: 1, borderTopColor: color.border },
});
