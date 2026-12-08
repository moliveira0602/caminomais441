import { useEffect, useState } from "react";
import { View } from "react-native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from "@expo-google-fonts/inter";
import { SourceSerif4_400Regular, SourceSerif4_400Regular_Italic, SourceSerif4_600SemiBold } from "@expo-google-fonts/source-serif-4";
import { usePilgrim } from "@/store/pilgrim";
import { deviceLocale } from "@/i18n";
import { color } from "@/theme";
import { registerServiceWorker } from "@/utils/pwa";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold,
    SourceSerif4_400Regular, SourceSerif4_400Regular_Italic, SourceSerif4_600SemiBold,
  });
  const [hydrated, setHydrated] = useState(usePilgrim.persist.hasHydrated());

  useEffect(() => {
    const unsub = usePilgrim.persist.onFinishHydration(() => setHydrated(true));
    if (usePilgrim.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    // Primeira abertura: língua do dispositivo (o utilizador confirma no onboarding).
    const s = usePilgrim.getState();
    if (!s.profile.onboarded && !s.profile.name) s.setProfile({ locale: deviceLocale() });
  }, [hydrated]);

  useEffect(() => {
    if (fontsLoaded && hydrated) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, hydrated]);

  useEffect(() => { registerServiceWorker(); }, []);

  if (!fontsLoaded || !hydrated) return <View style={{ flex: 1, backgroundColor: color.navy900 }} />;

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.canvas }, animation: "slide_from_right" }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
        <Stack.Screen name="sos" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      </Stack>
    </SafeAreaProvider>
  );
}
