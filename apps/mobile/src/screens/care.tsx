import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Icons } from "@/components/icon";
import { estimateMinutes, poisAlong } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { Button, Card, Chips, Notice, Stat, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim } from "@/store/pilgrim";
import { CARE_SECTIONS, CARE_UI, KIT_ITEMS, type CareLocale, type CareSectionId } from "@/data/care-content";
import { categoryColor, color, radius, space } from "@/theme";

const SECTION_ICON: Record<CareSectionId, (c: string) => React.ReactNode> = {
  eat: (c) => <Icons.food size={22} color={c} />,
  water: (c) => <Icons.bottle size={22} color={c} />,
  feet: (c) => <Icons.walk size={22} color={c} />,
  care: (c) => <Icons.care size={22} color={c} />,
  kit: (c) => <Icons.backpack size={22} color={c} />,
};
const SECTION_TINT: Record<CareSectionId, string> = { eat: categoryColor.restaurant, water: categoryColor.water, feet: color.secondary, care: color.danger, kit: color.earth };

/** Cuidados e alimentação: estimativa de água para a etapa, conselhos práticos e kit da mochila. */
export function CareScreen() {
  const { locale } = useT();
  const loc: CareLocale = locale === "en" || locale === "es" ? locale : "pt";
  const ui = CARE_UI[loc];
  const sections = CARE_SECTIONS[loc];
  const [sectionId, setSectionId] = useState<CareSectionId>("eat");
  const section = sections.find((s) => s.id === sectionId) ?? sections[0];
  const tint = SECTION_TINT[section.id];

  return (
    <Page>
      <AppHeader title={ui.title} />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        <TodayCard />
        <Chips<CareSectionId>
          style={{ marginHorizontal: -space[4] }}
          label={ui.title}
          value={sectionId}
          onChange={setSectionId}
          options={sections.map((s) => ({ value: s.id, label: s.label }))}
        />

        <View style={styles.intro}>
          <View style={[styles.introIcon, { backgroundColor: `${tint}1A` }]}>{SECTION_ICON[section.id](tint)}</View>
          <Text variant="body" tone="textPrimary" style={{ flex: 1 }}>{section.intro}</Text>
        </View>

        {section.id === "kit" ? <Kit /> : (
          <View style={{ gap: space[3] }}>
            {section.items.map((it, i) => (
              <Card key={it.title} style={{ gap: 6 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={[styles.num, { backgroundColor: `${tint}1A` }]}><Text variant="label" style={{ color: tint }}>{i + 1}</Text></View>
                  <Text variant="h5" tone="textPrimary" style={{ flex: 1 }}>{it.title}</Text>
                </View>
                <Text variant="body" tone="textPrimary" style={{ lineHeight: 24 }}>{it.body}</Text>
              </Card>
            ))}
          </View>
        )}

        <Card style={{ backgroundColor: color.dangerBg, borderColor: color.dangerBorder, gap: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Icons.emergency size={22} color={color.danger} />
            <Text variant="h5" tone="textPrimary" style={{ flex: 1 }}>{ui.sos}</Text>
          </View>
          <Text variant="bodySm" tone="textPrimary">{ui.sosBody}</Text>
          <Button label="SOS" onPress={() => router.push("/sos")} variant="danger" size="md" icon={<Icons.emergency size={18} color={color.white} />} />
        </Card>
        <Notice tone="neutral">{ui.disclaimer}</Notice>
      </Screen>
    </Page>
  );
}

/** Estimativa de água e recursos da etapa atual, a partir dos dados reais da rota (OpenStreetMap). */
function TodayCard() {
  const { locale, intl } = useT();
  const loc: CareLocale = locale === "en" || locale === "es" ? locale : "pt";
  const ui = CARE_UI[loc];
  const j = useJourney();
  const pace = usePilgrim((s) => s.profile.pace);
  const s = j.stage;
  const minutes = estimateMinutes(s.distanceKm, s.ascentM, pace);
  const litres = Math.max(1, Math.ceil((minutes / 60) * 0.5 * 2) / 2);
  const along = (category: "water" | "pharmacy" | "restaurant" | "supermarket", off = 400) => poisAlong(s.startKm, s.endKm, { category, maxOffRouteM: off }).length;
  const water = along("water", 250);
  const pharm = along("pharmacy", 1500);
  const food = along("restaurant") + along("supermarket", 800);
  const fmt = (n: number) => n.toLocaleString(intl, { maximumFractionDigits: 1 });
  return (
    <Card style={{ gap: 12 }}>
      <Text variant="micro" tone="textSecondary" style={{ letterSpacing: 0.6 }}>{ui.today.replace("{n}", String(s.number))} · {s.fromName} → {s.toName}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={styles.waterBadge}><Icons.bottle size={26} color={categoryColor.water} /></View>
        <View style={{ flex: 1 }}>
          <Text variant="h4" tone="textPrimary">{ui.waterTip.replace("{l}", fmt(litres))}</Text>
          <Text variant="caption" tone="textSecondary">{ui.waterNote}</Text>
        </View>
      </View>
      <View style={styles.stats}>
        <Stat value={String(water)} label={ui.fountains} />
        <Stat value={String(pharm)} label={ui.pharmacies} />
        <Stat value={String(food)} label={ui.food} />
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button label={ui.seeWater} variant="secondary" size="sm" icon={<Icons.water size={16} color={color.secondaryStrong} />} onPress={() => router.push("/servicos/water")} style={{ flex: 1 }} />
        <Button label={ui.seeHealth} variant="secondary" size="sm" icon={<Icons.pharmacy size={16} color={color.secondaryStrong} />} onPress={() => router.push("/servicos/health")} style={{ flex: 1 }} />
      </View>
    </Card>
  );
}

/** Lista de verificação da mochila (guardada neste telemóvel). */
function Kit() {
  const { locale } = useT();
  const loc: CareLocale = locale === "en" || locale === "es" ? locale : "pt";
  const ui = CARE_UI[loc];
  const items = KIT_ITEMS[loc];
  const checked = usePilgrim((s) => s.careChecked);
  const toggle = usePilgrim((s) => s.toggleCare);
  const done = items.filter((i) => checked.includes(i.id)).length;
  return (
    <View style={{ gap: space[3] }}>
      <Card padded={false} style={{ overflow: "hidden" }}>
        <View style={styles.kitHead}>
          <Text variant="h5" tone="textPrimary">{ui.kitCount.replace("{a}", String(done)).replace("{b}", String(items.length))}</Text>
          <View style={styles.kitTrack}><View style={[styles.kitFill, { width: `${(done / items.length) * 100}%` }]} /></View>
        </View>
        {items.map((it, i) => {
          const on = checked.includes(it.id);
          return (
            <Pressable key={it.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggle(it.id)} style={[styles.kitRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.border }]}>
              <View style={[styles.box, on && { backgroundColor: color.success, borderColor: color.success }]}>{on ? <Icons.check size={14} color={color.white} /> : null}</View>
              <Text variant="body" tone={on ? "textSecondary" : "textPrimary"} style={[{ flex: 1 }, on && { textDecorationLine: "line-through" }]}>{it.label}</Text>
            </Pressable>
          );
        })}
      </Card>
      <Notice tone="neutral">{ui.kitNote}</Notice>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { flexDirection: "row", alignItems: "center", gap: 12 },
  introIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  num: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  waterBadge: { width: 52, height: 52, borderRadius: 16, backgroundColor: color.infoBg, alignItems: "center", justifyContent: "center" },
  stats: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  kitHead: { padding: 14, gap: 10 },
  kitTrack: { height: 8, borderRadius: 4, backgroundColor: color.track, overflow: "hidden" },
  kitFill: { height: "100%", backgroundColor: color.success, borderRadius: 4 },
  kitRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 13, minHeight: 50 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: color.textPlaceholder, alignItems: "center", justifyContent: "center" },
});
