import { useEffect, useState, useSyncExternalStore } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, AtkinsonHyperlegibleNext_400Regular, AtkinsonHyperlegibleNext_500Medium, AtkinsonHyperlegibleNext_600SemiBold, AtkinsonHyperlegibleNext_700Bold, AtkinsonHyperlegibleNext_800ExtraBold } from "@expo-google-fonts/atkinson-hyperlegible-next";
import { Inter_700Bold } from "@expo-google-fonts/inter";
import { SourceSerif4_400Regular, SourceSerif4_400Regular_Italic, SourceSerif4_600SemiBold } from "@expo-google-fonts/source-serif-4";
import { isRouteAvailable, loadRoute, setActiveRoute } from "@camino/data";
import { dismissPreloader, Preloader } from "@/components/preloader";
import { LocationTracker } from "@/components/location-tracker";
import { usePilgrim } from "@/store/pilgrim";
import { deviceLocale } from "@/i18n";
import { color } from "@/theme";
import { registerServiceWorker } from "@/utils/pwa";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsOk, fontsError] = useFonts({
    AtkinsonHyperlegibleNext_400Regular, AtkinsonHyperlegibleNext_500Medium, AtkinsonHyperlegibleNext_600SemiBold, AtkinsonHyperlegibleNext_700Bold, AtkinsonHyperlegibleNext_800ExtraBold,
    Inter_700Bold,
    SourceSerif4_400Regular, SourceSerif4_400Regular_Italic, SourceSerif4_600SemiBold,
  });
  // Se uma fonte falhar (rede fraca), abre-se com a do sistema em vez de ficar a carregar para sempre.
  const fontsLoaded = fontsOk || !!fontsError;
  const hydrated = useSyncExternalStore(usePilgrim.persist.onFinishHydration, usePilgrim.persist.hasHydrated, () => false);

  // A rota guardada no perfil tem de estar carregada e ativa antes do primeiro ecrã (os dados das rotas são carregados a pedido).
  const [routeReady, setRouteReady] = useState(false);
  useEffect(() => {
    if (!hydrated) return;
    const id = usePilgrim.getState().profile.routeId;
    // Rota retirada entretanto (ex.: Norte): volta à Central; o progresso fica guardado na rota antiga.
    const target = isRouteAvailable(id) ? id : "portugues-central";
    loadRoute(target).then(() => { if (target === id) setActiveRoute(id); else usePilgrim.getState().setProfile({ routeId: target }); }).catch(() => usePilgrim.getState().setProfile({ routeId: "portugues-central" })).finally(() => setRouteReady(true));
  }, [hydrated]);
  const routeKey = usePilgrim((s) => (s.profile.onboarded ? s.profile.routeId : "onboarding"));

  useEffect(() => {
    if (!hydrated) return;
    // Primeira abertura: língua do dispositivo (o utilizador confirma no onboarding).
    const s = usePilgrim.getState();
    if (!s.profile.onboarded && !s.profile.name) s.setProfile({ locale: deviceLocale() });
  }, [hydrated]);

  useEffect(() => {
    if (!fontsLoaded || !hydrated || !routeReady) return;
    SplashScreen.hideAsync().catch(() => {});
    dismissPreloader();
  }, [fontsLoaded, hydrated, routeReady]);

  useEffect(() => { registerServiceWorker(); }, []);

  if (!fontsLoaded || !hydrated || !routeReady) return <Preloader onLayout={() => SplashScreen.hide()} />;

  return (
    <SafeAreaProvider>
      <LocationTracker />
      <Stack key={routeKey} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.background }, animation: "slide_from_right" }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
        <Stack.Screen name="sos" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
