import { Linking, Platform, View } from "react-native";
import { Button, Notice, Text } from "@/components/ui";
import { useT } from "@/i18n";
import type { GpsIssue } from "@/hooks/use-location";

/** Explica porque não há posição e o que fazer (definições do sistema ou tentar de novo). */
export function GpsNotice({ issue, onRetry }: { issue: GpsIssue | null; onRetry: () => void }) {
  const { t } = useT();
  if (!issue) return null;
  const msg = issue === "denied" && Platform.OS === "web" ? t("gps.deniedWeb") : t(`gps.${issue}`);
  const needsSettings = Platform.OS !== "web" && (issue === "denied" || issue === "off");
  return (
    <View accessibilityLiveRegion="polite">
      <Notice tone="warning">
        <Text variant="caption" tone="textPrimary" style={{ lineHeight: 17 }}>{msg}</Text>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
          {needsSettings ? <Button label={t("gps.openSettings")} size="sm" variant="secondary" onPress={() => { void Linking.openSettings(); }} /> : null}
          <Button label={t("gps.retry")} size="sm" variant={needsSettings ? "outline" : "secondary"} onPress={onRetry} />
        </View>
      </Notice>
    </View>
  );
}
