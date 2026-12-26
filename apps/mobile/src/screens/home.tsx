import { useEffect, useRef, type ElementRef } from "react";
import { BlurView } from "expo-blur";
import { Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { router, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { Icons } from "@/components/icon";
import { NotificationsBell } from "@/components/notifications-bell";
import { formatDuration, formatKm, route } from "@camino/data";
import { Logo } from "@/components/shell";
import { Button, Card, ProgressBar, Text } from "@/components/ui";
import { ConditionsPanel } from "@/components/conditions-panel";
import { SosFab } from "@/components/sos-fab";
import { AssistantFab } from "@/components/assistant-fab";
import { GuideLogo } from "@/components/guide-logo";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim } from "@/store/pilgrim";
import { onTabReselect } from "@/utils/tab-events";
import { photo } from "@/data/photos";
import { categoryColor, alpha, color, MAX_CONTENT_WIDTH, radius, shadow, space, TAB_BAR_HEIGHT } from "@/theme";

type Tile = { key: string; title: string; sub: string; tint: string; soft: string; icon: (typeof Icons)["walk"]; href: Href };

export function Home() {
  const { t, intl } = useT();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const name = usePilgrim((s) => s.profile.name);
  const startStage = usePilgrim((s) => s.startStage);
  const resumeStage = usePilgrim((s) => s.resumeStage);
  const nextStage = usePilgrim((s) => s.nextStage);
  const j = useJourney();
  const s = j.stage;
  const routeName = route.name;
  // Imagem principal da app: a fachada do Obradoiro (meta do Caminho), em alta resolução.
  const img = photo(width >= 900 ? "santiago-obradoiro-wide" : "santiago-obradoiro");
  const heroH = Math.max(250, Math.round(height * (width >= 900 ? 0.5 : 0.4)));
  const wide = width >= 900;
  const scrollRef = useRef<ElementRef<typeof ScrollView>>(null);
  useEffect(() => onTabReselect("index", () => scrollRef.current?.scrollTo({ y: 0, animated: true })), []);

  const status = (() => {
    switch (j.status) {
      case "walking": return t("home.statusWalking", { n: s.number, route: routeName });
      case "resting": return t("home.statusResting", { n: s.number, from: s.fromName, to: s.toName });
      case "stage_done": return t("home.statusStageDone", { n: s.number });
      case "completed": return t("home.statusCompleted");
      default:
        if (j.daysToStart != null && j.daysToStart > 0) return t("home.statusPlanning", { days: j.daysToStart, route: routeName });
        if (j.daysToStart != null && j.daysToStart <= 0) return t("home.statusPlanningToday");
        return t("home.statusPlanningNoDate", { route: routeName });
    }
  })();

  const tiles: Tile[] = [
    { key: "camino", title: t("home.myCamino"), sub: t("home.myCaminoSub"), tint: color.primaryInk, soft: color.primarySoft, icon: Icons.walk, href: "/caminho" },
    { key: "map", title: t("home.mapNav"), sub: t("home.mapNavSub"), tint: color.success, soft: color.successBg, icon: Icons.place, href: "/mapa" },
    { key: "lodging", title: t("home.lodging"), sub: t("home.lodgingSub"), tint: color.secondary, soft: color.surfaceSecondary, icon: Icons.accommodation, href: "/alojamentos" },
    { key: "services", title: t("home.services"), sub: t("home.servicesSub"), tint: categoryColor.restaurant, soft: alpha(categoryColor.restaurant, 0.12), icon: Icons.restaurant, href: "/servicos" },
    { key: "community", title: t("home.community"), sub: t("home.communitySub"), tint: categoryColor.transport, soft: alpha(categoryColor.transport, 0.12), icon: Icons.community, href: "/comunidade" },
    { key: "care", title: t("home.care"), sub: t("home.careSub"), tint: color.danger, soft: color.dangerBg, icon: Icons.care, href: "/cuidados" },
  ];

  const primaryAction = (() => {
    if (j.status === "planning") return <Button label={t("home.startStage", { n: s.number })} onPress={() => { startStage(); router.push("/mapa"); }} block />;
    if (j.status === "resting") return <Button label={t("home.resumeStage")} onPress={() => { resumeStage(); router.push("/mapa"); }} block />;
    if (j.status === "stage_done") return <Button label={t("home.startStage", { n: Math.min(route.stages.length, s.number + 1) })} onPress={() => { nextStage(); startStage(Math.min(route.stages.length, s.number + 1)); router.push("/mapa"); }} block />;
    if (j.status === "walking") return <Button label={t("home.mapNav")} variant="secondary" onPress={() => router.push("/mapa")} block />;
    return <Button label={t("journey.generateReport")} variant="shell" onPress={() => router.push("/diario")} block />;
  })();

  return (
    <View style={{ flex: 1, backgroundColor: color.surfaceDark }}>
      <StatusBar style="light" />
      {/* Fotografia a toda a altura do ecrã, fixa; o conteúdo desliza por cima */}
      <Image source={img.source} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} resizeMode="cover" accessibilityIgnoresInvertColors />
      <LinearGradient colors={[alpha(color.black, 0.5), alpha(color.black, 0.18), alpha(color.black, 0), alpha(color.surfaceDark, 0.72), alpha(color.surfaceDark, 0.5)]} locations={[0, 0.12, 0.26, 0.46, 1]} style={StyleSheet.absoluteFill} pointerEvents="none" />
      {/* Barra da marca sobre a fotografia */}
      <View style={{ zIndex: 2 }}>
        <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
          <Logo size={21} inverse />
          <NotificationsBell />
        </View>
      </View>

      <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroSpace, { height: heroH }]}>
          <View style={styles.heroText}>
            <Text variant="h2" tone="white" accessibilityRole="header" style={styles.heroShadow}>{name ? t("home.greeting", { name }) : t("home.greetingAnon")}</Text>
            <Text variant="body" style={[{ color: alpha(color.white, 0.95), marginTop: 4, maxWidth: 320, fontFamily: "AtkinsonHyperlegibleNext_500Medium" }, styles.heroShadow]}>{status}</Text>
          </View>
          {img.credit ? (
            <Text variant="micro" style={styles.credit} numberOfLines={1}>
              {t("common.photoCredit")}: {img.credit.author} · {img.credit.license}{img.credit.note?.includes("adaptada") ? ` · ${t("common.photoAdapted")}` : ""}
            </Text>
          ) : null}
        </View>

        {/* Painel desfocado: começa onde começam os cards e deixa a fotografia a "respirar" por trás */}
        <View style={[styles.panel, { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 28 }]}>
          <BlurView intensity={60} tint="light" style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: alpha(color.background, 0.84) }]} pointerEvents="none" />
        <View style={styles.content}>
          <View style={[styles.grid, wide && { gap: 14 }]}>
            {tiles.map((tile) => (
              <Pressable
                key={tile.key}
                accessibilityRole="button"
                accessibilityLabel={`${tile.title}. ${tile.sub}`}
                onPress={() => router.push(tile.href)}
                style={({ pressed }) => [styles.tile, wide && { width: "31.8%" }, pressed && { transform: [{ scale: 0.97 }], backgroundColor: color.surfaceMuted }]}
              >
                <View style={[styles.tileIcon, { backgroundColor: tile.soft }]}><tile.icon size={24} color={tile.tint} weight="duotone" /></View>
                <Text variant="h6" tone="textPrimary" align="center" style={{ marginTop: 8 }} numberOfLines={2}>{tile.title}</Text>
                <Text variant="caption" tone="textSecondary" align="center" numberOfLines={1} style={{ fontSize: 13, lineHeight: 17 }}>{tile.sub}</Text>
              </Pressable>
            ))}
          </View>

          {/* Progresso contextual */}
          <Card style={{ marginTop: space[4] }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text variant="caption" tone="textSecondary">{t("stage.title", { n: s.number, from: s.fromName, to: s.toName })}</Text>
                <Text variant="h3" tone="textPrimary" style={{ marginTop: 2 }}>
                  {formatKm(j.remainingTotal, intl)} <Text variant="bodySm" tone="textSecondary">{t("home.toSantiago")}</Text>
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text variant="label" tone="textPrimary">{formatKm(s.distanceKm, intl)}</Text>
                <Text variant="caption" tone="textSecondary">{formatDuration(j.minutes)} · {t(`stage.${j.difficulty}`)}</Text>
              </View>
            </View>
            <View style={{ marginTop: 12 }}>
              <ProgressBar value={j.stageProgressPct} label={t("home.stageProgress")} />
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
                <Text variant="caption" tone="textSecondary">{t("stage.done", { km: formatKm(j.doneInStageKm, intl) })}</Text>
                <Text variant="caption" tone="textSecondary">{t("stage.toGo", { km: formatKm(j.remainingStageKm, intl) })}</Text>
              </View>
            </View>
            <View style={{ marginTop: 14 }}>{primaryAction}</View>
          </Card>

          <View style={{ marginTop: space[3] }}>
            <ConditionsPanel lat={s.geometry.at(-1)![1]} lon={s.geometry.at(-1)![0]} place={s.toName} />
          </View>

          <View style={[styles.row2, { marginTop: space[3] }]}>
            <Card style={{ flex: 1 }} onPress={() => (j.nextWater ? router.push(`/poi/${j.nextWater.id}`) : router.push("/servicos/water"))} accessibilityLabel={t("home.nextRest")}>
              <Icons.water size={20} color={color.secondary} />
              <Text variant="caption" tone="textSecondary" style={{ marginTop: 8 }}>{t("home.nextRest")}</Text>
              {j.nextWater ? (
                <>
                  <Text variant="h5" tone="textPrimary" numberOfLines={1}>{formatKm(Math.max(0, j.nextWater.routeKm - (s.startKm + j.doneInStageKm)), intl)}</Text>
                  <Text variant="caption" tone="textSecondary" numberOfLines={1}>{j.nextWater.name ?? `km ${j.nextWater.routeKm}`}</Text>
                </>
              ) : (
                <Text variant="caption" tone="textSecondary">{t("common.unknown")}</Text>
              )}
            </Card>
          </View>

          {/* Atalhos essenciais — emergência nunca atrás de paywall */}
          <View style={[styles.row2, { marginTop: space[3] }]}>
            <QuickLink icon={<Icons.stamp size={20} color={color.textPrimary} />} label={t("home.credential")} onPress={() => router.push("/credencial")} />
            <QuickLink icon={<Icons.heritage size={20} color={color.textPrimary} />} label={t("home.heritageShort")} onPress={() => router.push("/patrimonio")} />
            <QuickLink icon={<Icons.route size={20} color={color.textPrimary} />} label={t("discover.short")} onPress={() => router.push("/descobrir")} />
          </View>

          {/* Convite ao guia: o botão flutuante é discreto, este cartão apresenta o Tio Santiago */}
          <Card onPress={() => router.push("/assistente")} accessibilityLabel={`${t("home.guideCta")}. ${t("home.guideSub")}`} style={{ marginTop: space[3], flexDirection: "row", alignItems: "center", gap: 12 }}>
            <GuideLogo width={132} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant="label" tone="textPrimary" numberOfLines={2}>{t("home.guideCta")}</Text>
              <Text variant="caption" tone="textSecondary" numberOfLines={2}>{t("home.guideSub")}</Text>
            </View>
            <Icons.chevronRight size={20} color={color.textPlaceholder} />
          </Card>
        </View>
        </View>
      </ScrollView>
      <AssistantFab />
      <SosFab />
    </View>
  );
}

function QuickLink({ icon, label, onPress, danger }: { icon: React.ReactNode; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.quick, danger && { borderColor: color.dangerBorder, backgroundColor: color.dangerBg }, pressed && { opacity: 0.85 }]}>
      {icon}
      <Text variant="label" tone={danger ? "dangerText" : "textPrimary"} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} align="center" style={{ alignSelf: "stretch" }}>{label}</Text>
    </Pressable>
  );
}


const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: space[4], paddingRight: space[1.5], paddingBottom: 6, width: "100%", maxWidth: MAX_CONTENT_WIDTH + 24, alignSelf: "center" },
  heroSpace: { width: "100%", justifyContent: "flex-end", paddingBottom: 30 },
  panel: { flexGrow: 1, width: "100%", overflow: "hidden", borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  heroShadow: { textShadowColor: alpha(color.black, 0.55), textShadowRadius: 10, textShadowOffset: { width: 0, height: 1 } },
  content: { width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center", paddingHorizontal: space[3], paddingTop: space[3] },
  heroText: { paddingHorizontal: space[4], paddingTop: space[2], width: "100%", maxWidth: MAX_CONTENT_WIDTH + 8, alignSelf: "center" },
  credit: { position: "absolute", right: 8, bottom: 6, color: alpha(color.white, 0.85), fontSize: 9.5, textShadowColor: alpha(color.black, 0.6), textShadowRadius: 3, maxWidth: "70%" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 },
  tileIcon: { width: 46, height: 46, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  tile: { width: "48.6%", minHeight: 124, backgroundColor: color.white, borderRadius: radius.md, alignItems: "center", justifyContent: "center", paddingHorizontal: 8, paddingVertical: 12, ...shadow.card },
  row2: { flexDirection: "row", gap: space[3] },
  quick: { flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 72, paddingHorizontal: 6, paddingVertical: 10, borderRadius: radius.md, backgroundColor: color.white, borderWidth: 1, borderColor: color.border },
});
