import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import Constants from "expo-constants";
import { Icons } from "@/components/icon";
import { route, type Pace } from "@camino/data";
import { AppHeader, Page, Screen } from "@/components/layout";
import { Button, Card, Chips, Divider, IconButton, Notice, SectionTitle, Segmented, Text } from "@/components/ui";
import { LOCALES, useT, type Locale } from "@/i18n";
import { usePilgrim } from "@/store/pilgrim";
import { canPromptInstall, isStandalone, onInstallAvailable, platformHint, promptInstall } from "@/utils/pwa";
import { saveFile } from "@/utils/gpx";
import { confirmAction } from "@/utils/share";
import { pickAvatar } from "@/utils/avatar";
import { color, radius, space } from "@/theme";

const SOURCES = [
  { label: "OpenStreetMap — percurso e pontos de interesse (ODbL)", url: "https://www.openstreetmap.org/copyright" },
  { label: `Waymarked Trails — relação OSM ${route.source.relation}`, url: route.source.url },
  { label: "Open-Meteo — previsão e altimetria (Copernicus DEM, CC BY 4.0)", url: "https://open-meteo.com" },
  { label: "OpenFreeMap — mapa base", url: "https://openfreemap.org" },
  { label: "Wikimedia Commons — fotografias (CC BY / CC BY-SA, autor indicado)", url: "https://commons.wikimedia.org" },
];

export function ProfileScreen() {
  const { t, locale, intl } = useT();
  const profile = usePilgrim((s) => s.profile);
  const setProfile = usePilgrim((s) => s.setProfile);
  const resetAll = usePilgrim((s) => s.resetAll);
  const [installable, setInstallable] = useState(canPromptInstall());
  useEffect(() => onInstallAvailable(() => setInstallable(true)), []);
  const hint = platformHint();
  const showInstall = hint !== "native" && !isStandalone();

  const exportData = () => {
    const s = usePilgrim.getState();
    const data = {
      exportedAt: new Date().toISOString(),
      app: "Camino+",
      profile: s.profile, journey: s.journey, journal: s.journal, contacts: s.contacts, stamps: s.stamps,
      favorites: s.favorites, restAfterDays: s.restAfterDays, dailyBudget: s.dailyBudget, nearbyVisible: s.nearbyVisible, joinedGroups: s.joinedGroups,
    };
    saveFile(`camino-plus-dados-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), "application/json");
  };
  const deleteAll = async () => {
    if (!(await confirmAction(t("profile.deleteConfirm")))) return;
    resetAll();
    router.replace("/onboarding");
  };
  const [busy, setBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const choosePhoto = async (source: "library" | "camera") => {
    setPhotoError(null);
    setBusy(true);
    const res = await pickAvatar(source);
    setBusy(false);
    if (res.ok) setProfile({ photo: res.uri });
    else if (res.reason === "denied") setPhotoError(t("profile.photoDenied"));
    else if (res.reason === "failed") setPhotoError(t("profile.photoFailed"));
  };
  const redo = () => { setProfile({ onboarded: false }); router.replace("/onboarding"); };

  return (
    <Page>
      <AppHeader title={t("profile.title")} back={false} />
      <Screen withTabBar contentStyle={{ padding: space[4], gap: space[4] }}>
        <Card style={{ gap: 16 }}>
          <View style={styles.head}>
            <Pressable
              onPress={() => choosePhoto("library")}
              accessibilityRole="button"
              accessibilityLabel={profile.photo ? t("profile.photoChange") : t("profile.photoAdd")}
              style={({ pressed }) => [styles.avatar, pressed && { opacity: 0.85 }]}
            >
              {profile.photo ? (
                <Image source={{ uri: profile.photo }} style={styles.avatarImg} contentFit="cover" accessibilityIgnoresInvertColors />
              ) : (
                <Text variant="h2" tone="white">{(profile.name || "P").slice(0, 1).toUpperCase()}</Text>
              )}
              <View style={styles.avatarBadge}>{busy ? <ActivityIndicator size="small" color={color.navy900} /> : <Icons.camera size={16} color={color.navy900} />}</View>
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text variant="h3">{profile.name || t("profile.title")}</Text>
              <Text variant="caption" tone="muted">{route.name}{profile.startDate ? ` · ${new Date(profile.startDate + "T00:00:00").toLocaleDateString(intl, { day: "numeric", month: "long" })}` : ""}</Text>
              <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>{t("profile.photoPrivacy")}</Text>
            </View>
          </View>
          <View style={styles.photoActions}>
            <Button size="sm" variant="secondary" label={profile.photo ? t("profile.photoChange") : t("profile.photoAdd")} icon={<Icons.camera size={16} color={color.blue700} />} onPress={() => choosePhoto("library")} disabled={busy} />
            {Platform.OS !== "web" ? <Button size="sm" variant="outline" label={t("profile.photoCamera")} onPress={() => choosePhoto("camera")} disabled={busy} /> : null}
            {profile.photo ? <Button size="sm" variant="ghost" label={t("profile.photoRemove")} icon={<Icons.delete size={16} color={color.danger} />} onPress={() => setProfile({ photo: null })} disabled={busy} /> : null}
          </View>
          {photoError ? <Notice tone="warning"><Text variant="caption">{photoError}</Text></Notice> : null}
        </Card>

        <SectionTitle title={t("profile.plan")} />
        <Card style={{ gap: 14 }}>
          <View style={styles.between}>
            <Text variant="label">{t("profile.dailyDistance")}</Text>
            <View style={styles.stepper}>
              <IconButton label="−" onPress={() => setProfile({ dailyKm: Math.max(10, profile.dailyKm - 1) })}><Icons.remove size={18} color={color.navy900} /></IconButton>
              <Text variant="h4" tone="navy900" style={{ minWidth: 56, textAlign: "center" }} accessibilityLiveRegion="polite">{profile.dailyKm} km</Text>
              <IconButton label="+" onPress={() => setProfile({ dailyKm: Math.min(45, profile.dailyKm + 1) })}><Icons.add size={18} color={color.navy900} /></IconButton>
            </View>
          </View>
          <Divider />
          <Text variant="label">{t("profile.pace")}</Text>
          <Segmented<Pace>
            label={t("profile.pace")}
            value={profile.pace}
            onChange={(pace) => setProfile({ pace })}
            tabs={[{ value: "relaxed", label: t("onboarding.paceRelaxed") }, { value: "moderate", label: t("onboarding.paceModerate") }, { value: "brisk", label: t("onboarding.paceBrisk") }]}
          />
        </Card>

        <SectionTitle title={t("profile.language")} />
        <Chips<Locale> style={{ marginHorizontal: -space[4] }} label={t("profile.language")} value={locale} onChange={(l) => setProfile({ locale: l })} options={LOCALES.map((l) => ({ value: l.code, label: l.native }))} />

        {showInstall ? (
          <>
            <SectionTitle title={t("profile.install")} />
            <Card style={{ gap: 10 }}>
              {hint !== "android" || !installable ? <Text variant="bodySm" tone="inkSoft">{t("install.ios")}</Text> : null}
              {hint !== "ios" ? <Text variant="bodySm" tone="inkSoft">{installable ? t("install.android") : t("install.androidMenu")}</Text> : null}
              {installable ? <Button label={t("install.installButton")} icon={<Icons.device size={18} color="#fff" />} onPress={async () => { await promptInstall(); setInstallable(canPromptInstall()); }} /> : null}
            </Card>
          </>
        ) : null}

        <SectionTitle title={t("profile.account")} />
        <Card style={{ gap: 8 }}>
          <Text variant="bodySm" tone="inkSoft">{t("profile.accountBody")}</Text>
          <Notice tone="neutral">{t("profile.accountUnavailable")}</Notice>
        </Card>

        <SectionTitle title={t("profile.privacy")} />
        <Card style={{ gap: 10 }}>
          <Text variant="bodySm" tone="inkSoft">{t("profile.privacyBody")}</Text>
          <Button label={t("profile.exportData")} variant="secondary" icon={<Icons.download size={18} color={color.navy900} />} onPress={exportData} />
          <Button label={t("profile.redoOnboarding")} variant="outline" icon={<Icons.reset size={18} color={color.navy900} />} onPress={redo} />
          <Button label={t("profile.deleteData")} variant="danger" icon={<Icons.delete size={18} color="#fff" />} onPress={deleteAll} />
        </Card>

        <SectionTitle title={t("profile.about")} />
        <Card padded={false}>
          {SOURCES.map((s, i) => (
            <View key={s.url}>
              {i > 0 ? <Divider inset={16} /> : null}
              <Text variant="bodySm" tone="blue600" style={styles.link} accessibilityRole="link" onPress={() => Linking.openURL(s.url)}>
                {s.label} ↗
              </Text>
            </View>
          ))}
        </Card>
        <Text variant="caption" tone="muted" align="center">{t("profile.version", { v: Constants.expoConfig?.version ?? "1.0.0" })}</Text>
      </Screen>
    </Page>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: color.navy900, alignItems: "center", justifyContent: "center" },
  avatarImg: { width: 76, height: 76, borderRadius: 38 },
  avatarBadge: { position: "absolute", right: -2, bottom: -2, width: 30, height: 30, borderRadius: 15, backgroundColor: color.shell500, borderWidth: 2, borderColor: "#fff", alignItems: "center", justifyContent: "center" },
  photoActions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  between: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: color.canvas, borderRadius: radius.full },
  link: { paddingHorizontal: space[4], paddingVertical: 14 },
});
