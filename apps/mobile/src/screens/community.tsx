import { StyleSheet, Switch, View } from "react-native";
import { Icons } from "@/components/icon";
import { route } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { Badge, Button, Card, Notice, SectionTitle, Text } from "@/components/ui";
import { LOCALES, useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim } from "@/store/pilgrim";
import { color, radius, space } from "@/theme";

/**
 * Comunidade — privacy first. Sem servidor ativo, nada é enviado: as preferências ficam guardadas
 * e serão aplicadas quando a conta existir. Nunca mostramos contagens ou perfis fictícios.
 */
export function CommunityScreen() {
  const { t, locale } = useT();
  const j = useJourney();
  const nearbyVisible = usePilgrim((s) => s.nearbyVisible);
  const setNearbyVisible = usePilgrim((s) => s.setNearbyVisible);
  const joined = usePilgrim((s) => s.joinedGroups);
  const toggleGroup = usePilgrim((s) => s.toggleGroup);
  const lang = LOCALES.find((l) => l.code === locale)?.native ?? locale;

  const groups = [
    { id: `stage-${j.stage.number}`, title: t("community.stageGroup", { n: j.stage.number }), body: `${j.stage.fromName} → ${j.stage.toName}`, icon: <Icons.community size={20} color={color.secondary} /> },
    { id: `route-${route.id}`, title: t("community.routeGroup", { route: route.name }), body: t("community.groupStageBody"), icon: <Icons.route size={20} color={color.secondary} /> },
    { id: `lang-${locale}`, title: t("community.languageGroup", { lang }), body: t("community.groupStageBody"), icon: <Icons.language size={20} color={color.secondary} /> },
  ];

  return (
    <Page>
      <AppHeader title={t("community.title")} />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        <Notice tone="brand">{t("community.backendNeeded")}</Notice>

        <SectionTitle title={t("community.nearby")} />
        <Card style={{ gap: 12 }}>
          <View style={styles.row}>
            <View style={styles.iconBox}><Icons.safety size={24} color={color.secondary} /></View>
            <View style={{ flex: 1 }}>
              <Text variant="h4">{nearbyVisible ? t("community.visibleOn") : t("community.nearbyOff")}</Text>
            </View>
            <Switch
              value={nearbyVisible}
              onValueChange={setNearbyVisible}
              accessibilityLabel={t("community.enableNearby")}
              trackColor={{ true: color.secondary, false: color.borderStrong }}
              thumbColor={color.white}
            />
          </View>
          <Text variant="bodySm" tone="textSecondary">{t("community.nearbyOffBody")}</Text>
        </Card>

        <SectionTitle title={t("community.groups")} />
        <View style={{ gap: 10 }}>
          {groups.map((g) => {
            const on = joined.includes(g.id);
            return (
              <Card key={g.id} style={styles.group}>
                <View style={styles.iconBox}>{g.icon}</View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="label">{g.title}</Text>
                  <Text variant="caption" tone="textSecondary" numberOfLines={2}>{g.body}</Text>
                  {on ? <View style={{ marginTop: 4 }}><Badge label={t("community.pendingSync")} tone="neutral" /></View> : null}
                </View>
                <Button label={on ? t("community.joined") : t("community.join")} size="sm" variant={on ? "secondary" : "outline"} onPress={() => toggleGroup(g.id)} accessibilityState={{ selected: on }} />
              </Card>
            );
          })}
        </View>

        <Notice tone="warning">{t("community.safety")}</Notice>
      </Screen>
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  group: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBox: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: color.surfaceSecondary, alignItems: "center", justifyContent: "center" },
});
