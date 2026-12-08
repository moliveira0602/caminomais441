import { Image, Linking, StyleSheet, View } from "react-native";
import { poisAlong } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { CaminoArrow, ShellMark } from "@/components/shell";
import { PoiRow } from "@/components/poi";
import { Card, EmptyState, SectionTitle, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { photo } from "@/data/photos";
import { color, radius, space } from "@/theme";
import { Icons } from "@/components/icon";

export function HeritageScreen() {
  const { t } = useT();
  const j = useJourney();
  const img = photo("santiago");
  const items = poisAlong(j.stage.startKm, j.stage.endKm, { category: ["heritage", "church"], maxOffRouteM: 600 })
    .filter((p) => p.name)
    .slice(0, 12);

  const blocks = [
    { icon: <ShellMark size={26} />, title: t("heritage.shellTitle"), body: t("heritage.shellBody") },
    { icon: <CaminoArrow size={26} />, title: t("heritage.arrowTitle"), body: t("heritage.arrowBody") },
    { icon: <Icons.diary size={24} color={color.shell500} />, title: t("heritage.credentialTitle"), body: t("heritage.credentialBody") },
  ];

  return (
    <Page>
      <AppHeader title={t("heritage.title")} />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        <View style={styles.hero}>
          <Image source={img.source} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} resizeMode="cover" accessibilityIgnoresInvertColors />
          <View style={styles.heroShade} />
          {img.credit ? (
            <Text variant="micro" style={styles.credit} onPress={() => Linking.openURL(img.credit!.sourceUrl)}>
              © {img.credit.author} · {img.credit.license}
            </Text>
          ) : null}
        </View>
        <Text variant="editorial" tone="inkSoft">{t("heritage.intro")}</Text>

        {blocks.map((b) => (
          <Card key={b.title} style={styles.block}>
            <View style={styles.mark}>{b.icon}</View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text variant="h4">{b.title}</Text>
              <Text variant="bodySm" tone="inkSoft">{b.body}</Text>
            </View>
          </Card>
        ))}

        <SectionTitle title={`${t("heritage.heritageNearby")} · ${j.stage.number}`} />
        {items.length ? (
          <Card padded={false}>{items.map((p) => <PoiRow key={p.id} poi={p} />)}</Card>
        ) : (
          <Card><EmptyState title={t("common.unknown")} body={t("common.noData")} /></Card>
        )}
        <Text variant="caption" tone="muted">{t("common.source")}: OpenStreetMap (ODbL)</Text>
      </Screen>
    </Page>
  );
}

const styles = StyleSheet.create({
  hero: { height: 180, borderRadius: radius.xl, overflow: "hidden", backgroundColor: color.navy900, justifyContent: "flex-end" },
  heroShade: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(8,39,71,0.25)" },
  credit: { color: "rgba(255,255,255,0.85)", textTransform: "none", fontSize: 10, padding: space[2], alignSelf: "flex-end" },
  block: { flexDirection: "row", gap: 14, alignItems: "flex-start" },
  mark: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.navy900, alignItems: "center", justifyContent: "center" },
});
