import { Image, StyleSheet } from "react-native";
import { router } from "expo-router";
import { EdgeFab } from "@/components/edge-fab";
import { useT } from "@/i18n";
import { color } from "@/theme";

/** Tio Santiago (assistente IA) flutuante na borda esquerda (meio escondido), com o avatar do Tio Santiago. */
export function AssistantFab() {
  const { t } = useT();
  return (
    <EdgeFab
      side="left" width={186} label={t("home.assistant")} caption={t("home.assistantShort")} background={color.earth}
      icon={<Image source={require("../../assets/images/tio-santiago-avatar.png")} style={styles.face} accessibilityIgnoresInvertColors />}
      onPress={() => router.push("/assistente")}
    />
  );
}

const styles = StyleSheet.create({
  face: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderColor: color.primary },
});
