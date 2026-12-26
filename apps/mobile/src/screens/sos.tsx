import { useState } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Icons } from "@/components/icon";
import { AppHeader, Page, Screen } from "@/components/layout";
import { Button, Card, Divider, Field, IconButton, Notice, SectionTitle, Text } from "@/components/ui";
import { useT } from "@/i18n";
import { useLocation } from "@/hooks/use-location";
import { useJourney } from "@/hooks/use-journey";
import { usePilgrim } from "@/store/pilgrim";
import { shareText } from "@/utils/share";
import { color, radius, space } from "@/theme";

/** Emergência: nunca premium, funciona sem conta e sem ligação (exceto obter GPS fresco). */
export function SosScreen() {
  const { t, intl } = useT();
  const { request, last, issue } = useLocation();
  const j = useJourney();
  const contacts = usePilgrim((s) => s.contacts);
  const addContact = usePilgrim((s) => s.addContact);
  const removeContact = usePilgrim((s) => s.removeContact);
  const [copied, setCopied] = useState(false);
  const [locating, setLocating] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const coords = last ? `${last.lat.toFixed(5)}, ${last.lon.toFixed(5)}` : null;
  const mapsUrl = last ? `https://www.openstreetmap.org/?mlat=${last.lat.toFixed(5)}&mlon=${last.lon.toFixed(5)}#map=17/${last.lat.toFixed(5)}/${last.lon.toFixed(5)}` : null;

  const locate = async () => { setLocating(true); await request(); setLocating(false); };
  const copy = async () => {
    if (!coords) return;
    await Clipboard.setStringAsync(`${coords} ${mapsUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const shareLocation = () => coords && shareText(`Camino+ · ${coords}\n${mapsUrl}`, t("sos.shareLocation"));
  const checkin = () => shareText(t("sos.checkinMessage", { place: j.stage.toName }), t("sos.checkin"));
  const canAdd = name.trim().length > 0 && /^[+\d][\d\s-]{5,}$/.test(phone.trim());

  return (
    <Page>
      <AppHeader title={t("sos.title")} />
      <Screen contentStyle={{ padding: space[4], gap: space[4] }}>
        <Card style={{ backgroundColor: color.danger, gap: 10 }}>
          <Text variant="h2" tone="white">112</Text>
          <Text variant="bodySm" tone="white">{t("sos.call112Body")}</Text>
          <Button label={t("sos.call112")} variant="inverse" size="lg" block icon={<Icons.call size={20} color={color.danger} />} onPress={() => Linking.openURL("tel:112")} />
        </Card>

        <Card style={{ gap: 10 }}>
          <View style={styles.row}><Icons.pin size={18} color={color.secondary} /><Text variant="h4">{t("sos.coordinates")}</Text></View>
          {coords ? (
            <>
              <Text variant="h3" selectable style={{ fontVariant: ["tabular-nums"] }}>{coords}</Text>
              <Text variant="caption" tone="textSecondary">
                {t("sos.lastKnown")}: {new Date(last!.at).toLocaleString(intl, { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })}
                {last!.accuracy ? ` · ±${Math.round(last!.accuracy)} m` : ""}
              </Text>
              <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
                <Button label={copied ? t("sos.copied") : t("sos.copy")} variant="secondary" size="sm" icon={copied ? <Icons.done size={16} color={color.success} /> : <Icons.copy size={16} color={color.textPrimary} />} onPress={copy} />
                <Button label={t("sos.getLocation")} variant="outline" size="sm" loading={locating} icon={<Icons.locate size={16} color={color.textPrimary} />} onPress={locate} />
              </View>
            </>
          ) : (
            <>
              <Text variant="bodySm" tone="textSecondary">{issue ? t(issue === "denied" && Platform.OS === "web" ? "gps.deniedWeb" : `gps.${issue}`) : t("sos.noLocation")}</Text>
              <Button label={t("sos.getLocation")} variant="primary" loading={locating} icon={<Icons.locate size={18} color={color.primaryForeground} />} onPress={locate} />
            </>
          )}
        </Card>

        <Card style={{ gap: 10 }}>
          <Text variant="h4">{t("sos.shareLocation")}</Text>
          <Text variant="bodySm" tone="textSecondary">{t("sos.shareBody")}</Text>
          <Button label={t("sos.shareLocation")} variant="secondary" disabled={!coords} icon={<Icons.share size={18} color={color.textPrimary} />} onPress={shareLocation} />
          <Divider />
          <Text variant="h4">{t("sos.checkin")}</Text>
          <Text variant="bodySm" tone="textSecondary">{t("sos.checkinBody")}</Text>
          <Button label={t("sos.checkin")} variant="outline" icon={<Icons.done size={18} color={color.textPrimary} />} onPress={checkin} />
        </Card>

        <SectionTitle title={t("sos.contacts")} />
        <Card padded={false}>
          {contacts.map((c, i) => (
            <View key={c.id}>
              {i > 0 ? <Divider inset={16} /> : null}
              <View style={styles.contact}>
                <View style={{ flex: 1 }}>
                  <Text variant="label">{c.name}</Text>
                  <Text variant="caption" tone="textSecondary">{c.phone}</Text>
                </View>
                <IconButton label={`${t("common.call")} ${c.name}`} onPress={() => Linking.openURL(`tel:${c.phone.replace(/\s/g, "")}`)}><Icons.call size={18} color={color.secondary} /></IconButton>
                <IconButton label={`${t("common.delete")} ${c.name}`} onPress={() => removeContact(c.id)}><Icons.delete size={18} color={color.textSecondary} /></IconButton>
              </View>
            </View>
          ))}
          <View style={{ padding: space[4], gap: 10, borderTopWidth: contacts.length ? StyleSheet.hairlineWidth : 0, borderTopColor: color.border }}>
            <Field label={t("sos.contactName")} value={name} onChangeText={setName} autoComplete="name" />
            <Field label={t("sos.contactPhone")} value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" placeholder="+351 …" />
            <Button label={t("sos.addContact")} variant="secondary" disabled={!canAdd} icon={<Icons.addContact size={18} color={color.textPrimary} />} onPress={() => { addContact({ name: name.trim(), phone: phone.trim() }); setName(""); setPhone(""); }} />
          </View>
        </Card>

        <SectionTitle title={t("sos.useful")} />
        <Card style={{ gap: 6 }}>
          <Text variant="bodySm">{t("sos.ptNumbers")}</Text>
          <Text variant="bodySm">{t("sos.esNumbers")}</Text>
        </Card>

        <Notice tone="neutral">
          <Text variant="label" tone="textPrimary">{t("sos.limits")}</Text>
          <Text variant="caption" tone="textPrimary" style={{ lineHeight: 17, marginTop: 2 }}>{t("sos.limitsBody")}</Text>
        </Notice>
      </Screen>
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  contact: { flexDirection: "row", alignItems: "center", gap: 4, paddingLeft: space[4], paddingRight: space[2], minHeight: 60, borderRadius: radius.md },
});
