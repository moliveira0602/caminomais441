import { Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { router, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { Icons } from "@/components/icon";
import { formatDuration, formatKm, route } from "@camino/data";
import { Logo } from "@/components/shell";
import { Button, Card, IconButton, ProgressBar, Text } from "@/components/ui";
import { WeatherCard } from "@/components/weather-card";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim } from "@/store/pilgrim";
import { stagePhoto } from "@/data/photos";
import { color, MAX_CONTENT_WIDTH, radius, shadow, space, TAB_BAR_HEIGHT } from "@/theme";

type Tile = { key: string; title: string; sub: string; icon: React.ReactNode; href: Href };

export function Home() {
  const { t, intl } = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const name = usePilgrim((s) => s.profile.name);
  const startStage = usePilgrim((s) => s.startStage);
  const resumeStage = usePilgrim((s) => s.resumeStage);
  const nextStage = usePilgrim((s) => s.nextStage);
  const j = useJourney();
  const s = j.stage;
  const routeName = route.name;
  const img = stagePhoto(s.to);
  const wide = width >= 900;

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
    { key: "camino", title: t("home.myCamino"), sub: t("home.myCaminoSub"), icon: <Icons.walk size={24} color={color.shell600} weight="duotone" />, href: "/caminho" },
    { key: "map", title: t("home.mapNav"), sub: t("home.mapNavSub"), icon: <Icons.place size={24} color={color.success} weight="duotone" />, href: "/mapa" },
    { key: "lodging", title: t("home.lodging"), sub: t("home.lodgingSub"), icon: <Icons.accommodation size={24} color={color.blue600} weight="duotone" />, href: "/alojamentos" },
    { key: "services", title: t("home.services"), sub: t("home.servicesSub"), icon: <Icons.restaurant size={24} color="#D97706" weight="duotone" />, href: "/servicos" },
    { key: "community", title: t("home.community"), sub: t("home.communitySub"), icon: <Icons.community size={24} color="#0E8C7E" weight="duotone" />, href: "/comunidade" },
    { key: "assistant", title: t("home.assistant"), sub: t("home.assistantSub"), icon: <Icons.assistant size={24} color={color.blue500} weight="duotone" />, href: "/assistente" },
  ];

  const primaryAction = (() => {
    if (j.status === "planning") return <Button label={t("home.startStage", { n: s.number })} onPress={() => { startStage(); router.push("/mapa"); }} block />;
    if (j.status === "resting") return <Button label={t("home.resumeStage")} onPress={() => { resumeStage(); router.push("/mapa"); }} block />;
    if (j.status === "stage_done") return <Button label={t("home.startStage", { n: Math.min(route.stages.length, s.number + 1) })} onPress={() => { nextStage(); startStage(Math.min(route.stages.length, s.number + 1)); router.push("/mapa"); }} block />;
    if (j.status === "walking") return <Button label={t("home.mapNav")} variant="secondary" onPress={() => router.push("/mapa")} block />;
    return <Button label={t("journey.generateReport")} variant="shell" onPress={() => router.push("/diario")} block />;
  })();

  return (
    <View style={{ flex: 1, backgroundColor: color.canvas }}>
      <StatusBar style="light" />
      {/* Barra fixa da marca */}
      <View style={{ backgroundColor: color.navy900, zIndex: 2 }}>
        <View style={[styles.top, { paddingTop: insets.top + 6 }]}>
          <Logo size={21} inverse />
          <IconButton label={t("home.alerts")} tone="inverse" onPress={() => router.push("/sos")}>
            <Icons.notifications size={20} color="#fff" />
          </IconButton>
        </View>
      </View>

      {/* Fotografia e conteúdo deslizam juntos: sem camadas fixas nem faixas vazias ao fazer scroll */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 28 }} showsVerticalScrollIndicator={false}>
        {/* cobre o "bounce" do iOS acima da fotografia com a cor da marca */}
        <View style={styles.bounceCover} />
        <View style={[styles.heroWrap, { height: HERO_H(wide) }]}>
          <Image source={img.source} style={styles.heroImg} resizeMode="cover" accessibilityIgnoresInvertColors />
          <LinearGradient colors={[color.navy900, "rgba(8,39,71,0.55)", "rgba(8,39,71,0)", "rgba(8,39,71,0)", "rgba(8,39,71,0.35)"]} locations={[0, 0.2, 0.42, 0.78, 1]} style={StyleSheet.absoluteFill} />
          <View style={styles.heroText}>
            <Text variant="h2" tone="white" accessibilityRole="header">{name ? t("home.greeting", { name }) : t("home.greetingAnon")}</Text>
            <Text variant="body" style={{ color: "rgba(255,255,255,0.92)", marginTop: 4, maxWidth: 300, fontFamily: "Inter_500Medium" }}>{status}</Text>
          </View>
          {img.credit ? (
            <Text variant="micro" style={styles.credit} numberOfLines={1}>
              {t("common.photoCredit")}: {img.credit.author} · {img.credit.license}
            </Text>
          ) : null}
        </View>

        <View style={styles.content}>
          <View style={[styles.grid, wide && { gap: 14 }]}>
            {tiles.map((tile) => (
              <Pressable
                key={tile.key}
                accessibilityRole="button"
                accessibilityLabel={`${tile.title}. ${tile.sub}`}
                onPress={() => router.push(tile.href)}
                style={({ pressed }) => [styles.tile, wide && { width: "31.8%" }, pressed && { transform: [{ scale: 0.97 }], backgroundColor: "#FAFBFD" }]}
              >
                {tile.icon}
                <Text variant="h6" tone="navy900" align="center" style={{ marginTop: 8 }} numberOfLines={2}>{tile.title}</Text>
                <Text variant="caption" tone="muted" align="center" numberOfLines={1} style={{ fontSize: 11 }}>({tile.sub})</Text>
              </Pressable>
            ))}
          </View>

          {/* Progresso contextual */}
          <Card style={{ marginTop: space[4] }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text variant="caption" tone="muted">{t("stage.title", { n: s.number, from: s.fromName, to: s.toName })}</Text>
                <Text variant="h3" tone="navy900" style={{ marginTop: 2 }}>
                  {formatKm(j.remainingTotal, intl)} <Text variant="bodySm" tone="muted">{t("home.toSantiago")}</Text>
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text variant="label" tone="navy900">{formatKm(s.distanceKm, intl)}</Text>
                <Text variant="caption" tone="muted">{formatDuration(j.minutes)} · {t(`stage.${j.difficulty}`)}</Text>
              </View>
            </View>
            <View style={{ marginTop: 12 }}>
              <ProgressBar value={j.stageProgressPct} label={t("home.stageProgress")} />
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
                <Text variant="caption" tone="muted">{t("stage.done", { km: formatKm(j.doneInStageKm, intl) })}</Text>
                <Text variant="caption" tone="muted">{t("stage.toGo", { km: formatKm(j.remainingStageKm, intl) })}</Text>
              </View>
            </View>
            <View style={{ marginTop: 14 }}>{primaryAction}</View>
          </Card>

          <View style={[styles.row2, { marginTop: space[3] }]}>
            <View style={{ flex: 1 }}>
              <WeatherCard lat={s.geometry.at(-1)![1]} lon={s.geometry.at(-1)![0]} place={s.toName} />
            </View>
            <Card style={{ flex: 1 }} onPress={() => (j.nextWater ? router.push(`/poi/${j.nextWater.id}`) : router.push("/servicos/water"))} accessibilityLabel={t("home.nextRest")}>
              <Icons.water size={20} color={color.blue600} />
              <Text variant="caption" tone="muted" style={{ marginTop: 8 }}>{t("home.nextRest")}</Text>
              {j.nextWater ? (
                <>
                  <Text variant="h5" tone="navy900" numberOfLines={1}>{formatKm(Math.max(0, j.nextWater.routeKm - (s.startKm + j.doneInStageKm)), intl)}</Text>
                  <Text variant="caption" tone="muted" numberOfLines={1}>{j.nextWater.name ?? `km ${j.nextWater.routeKm}`}</Text>
                </>
              ) : (
                <Text variant="caption" tone="muted">{t("common.unknown")}</Text>
              )}
            </Card>
          </View>

          {/* Atalhos essenciais — emergência nunca atrás de paywall */}
          <View style={[styles.row2, { marginTop: space[3] }]}>
            <QuickLink icon={<Icons.stamp size={20} color={color.navy900} />} label={t("home.credential")} onPress={() => router.push("/credencial")} />
            <QuickLink icon={<Icons.heritage size={20} color={color.navy900} />} label={t("home.heritageShort")} onPress={() => router.push("/patrimonio")} />
            <QuickLink icon={<Icons.emergency size={20} color={color.danger} />} label={t("home.sos")} onPress={() => router.push("/sos")} danger />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function QuickLink({ icon, label, onPress, danger }: { icon: React.ReactNode; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.quick, danger && { borderColor: "#F5C6CB", backgroundColor: color.dangerBg }, pressed && { opacity: 0.85 }]}>
      {icon}
      <Text variant="label" tone={danger ? "danger" : "navy900"} numberOfLines={2} style={{ flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}

/** Altura da fotografia: suficiente para mostrar o motivo inteiro (≈ proporção 3:2 recortada nas laterais). */
const HERO_H = (wide: boolean) => (wide ? 380 : 312);
const TILE_OVERLAP = 26;

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: space[4], paddingRight: space[1.5], paddingBottom: 6, width: "100%", maxWidth: MAX_CONTENT_WIDTH + 24, alignSelf: "center" },
  bounceCover: { position: "absolute", top: -800, left: 0, right: 0, height: 800, backgroundColor: color.navy900 },
  heroWrap: { width: "100%", overflow: "hidden", backgroundColor: color.navy800 },
  content: { width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center", paddingHorizontal: space[3], marginTop: -TILE_OVERLAP },
  heroImg: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  heroText: { paddingHorizontal: space[4], paddingTop: space[2], width: "100%", maxWidth: MAX_CONTENT_WIDTH + 8, alignSelf: "center" },
  credit: { position: "absolute", right: 8, bottom: TILE_OVERLAP + 6, color: "rgba(255,255,255,0.85)", fontSize: 9.5, textShadowColor: "rgba(0,0,0,0.6)", textShadowRadius: 3, maxWidth: "70%" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 },
  tile: { width: "48.6%", minHeight: 104, backgroundColor: "#fff", borderRadius: radius.md, alignItems: "center", justifyContent: "center", paddingHorizontal: 8, paddingVertical: 12, ...shadow.card },
  row2: { flexDirection: "row", gap: space[3] },
  quick: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 52, paddingHorizontal: 12, borderRadius: radius.md, backgroundColor: "#fff", borderWidth: 1, borderColor: color.line },
});
