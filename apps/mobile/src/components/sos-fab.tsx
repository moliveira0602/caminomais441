import { router } from "expo-router";
import { Icons } from "@/components/icon";
import { EdgeFab } from "@/components/edge-fab";
import { useT } from "@/i18n";
import { color } from "@/theme";

/** SOS flutuante na borda direita (meio escondido). */
export function SosFab() {
  const { t } = useT();
  return <EdgeFab side="right" label={t("home.sos")} caption="SOS" background={color.danger} icon={<Icons.emergency size={24} color={color.white} />} onPress={() => router.push("/sos")} />;
}
