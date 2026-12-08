import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { CaminoTabBar } from "@/components/tab-bar";
import { usePilgrim } from "@/store/pilgrim";

export default function TabsLayout() {
  const onboarded = usePilgrim((s) => s.profile.onboarded);
  if (!onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs tabBar={(props) => <CaminoTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="mapa" />
      <Tabs.Screen name="caminho" />
      <Tabs.Screen name="diario" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}
