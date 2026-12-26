import { StyleSheet, View } from "react-native";
import { Icons } from "@/components/icon";
import { route } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { QrCode } from "@/components/qr-code";
import { Logo, ShellMark } from "@/components/shell";
import { Badge, Card, EmptyState, Notice, SectionTitle, Stat, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim } from "@/store/pilgrim";
import { alpha, color, radius, space } from "@/theme";

/**
 * Credencial digital — complementar à oficial. O QR identifica o peregrino localmente;
 * carimbos só são emitidos por parceiros verificados (assinados no servidor — ver SECURITY.md).
 */
export function CredentialScreen() {
  const { t, intl } = useT();
  const j = useJourney();
  const profile = usePilgrim((s) => s.profile);
  const stamps = usePilgrim((s) => s.stamps);
  const pilgrimId = usePilgrim((s) => s.pilgrimId);
  const payload = `caminoplus:credential:v1:${pilgrimId}:${profile.routeId}`;
  const lastStamp = stamps.at(-1);

  return (
    <Page>
      <AppHeader title={t("credential.title")} />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        <View style={styles.pass}>
          <View style={styles.passHead}>
            <Logo size={18} inverse />
            <Text variant="micro" style={{ color: color.primary }}>{route.name}</Text>
          </View>
          <View style={styles.qrWrap}>
            <QrCode value={payload} size={196} />
          </View>
          <Text variant="h3" tone="white" align="center">{profile.name || t("credential.subtitle")}</Text>
          <Text variant="caption" align="center" style={{ color: color.onDarkMuted }}>{t("credential.qrHint")}</Text>
          <View style={styles.stats}>
            <Stat value={`${j.completed.length}/${route.stages.length}`} label={t("credential.stages")} align="center" inverse />
            <Stat value={String(stamps.length)} label={t("credential.stamps")} align="center" inverse />
            <Stat value={`${j.totalWalked} km`} label={t("credential.walked")} align="center" inverse />
          </View>
        </View>

        <Notice tone="warning">{t("credential.disclaimer")}</Notice>
        <Notice tone="neutral">{t("credential.unsigned")}</Notice>

        <SectionTitle title={t("credential.history")} />
        {stamps.length === 0 ? (
          <Card>
            <EmptyState icon={<Icons.stamp size={28} color={color.secondary} />} title={t("credential.noStamps")} body={t("credential.noStampsBody")} />
          </Card>
        ) : (
          <Card padded={false}>
            {stamps.slice().reverse().map((s) => (
              <View key={s.id} style={styles.stamp}>
                <View style={styles.stampMark}><ShellMark size={22} /></View>
                <View style={{ flex: 1 }}>
                  <Text variant="label">{s.issuer}</Text>
                  <Text variant="caption" tone="textSecondary">{s.place} · {new Date(s.at).toLocaleDateString(intl, { day: "numeric", month: "short" })}</Text>
                </View>
                {s.demo ? <Badge label={t("common.demo")} tone="demo" /> : s.signature ? <Badge label={t("credential.validated")} tone="success" /> : null}
              </View>
            ))}
          </Card>
        )}
        {lastStamp ? <Text variant="caption" tone="textSecondary">{t("credential.lastStamp")}: {lastStamp.place}</Text> : null}
      </Screen>
    </Page>
  );
}

const styles = StyleSheet.create({
  pass: { backgroundColor: color.surfaceDark, borderRadius: radius.xl, padding: space[5], gap: 12, alignItems: "center" },
  passHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", alignSelf: "stretch" },
  qrWrap: { backgroundColor: color.white, borderRadius: radius.lg, padding: 10, marginTop: 4 },
  stats: { flexDirection: "row", justifyContent: "space-around", alignSelf: "stretch", marginTop: 6, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: alpha(color.white, 0.2) },
  stamp: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: space[4], minHeight: 64, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: color.border },
  stampMark: { width: 40, height: 40, borderRadius: 20, backgroundColor: color.surfaceDark, alignItems: "center", justifyContent: "center" },
});
