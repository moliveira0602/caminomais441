import { Platform, Share } from "react-native";
import * as Clipboard from "expo-clipboard";

/** Partilha texto: Web Share API → folha nativa → cópia para a área de transferência. Devolve "shared" | "copied". */
export async function shareText(message: string, title?: string): Promise<"shared" | "copied"> {
  if (Platform.OS === "web") {
    const nav = typeof navigator !== "undefined" ? (navigator as Navigator & { share?: (d: { text: string; title?: string }) => Promise<void> }) : null;
    if (nav?.share) {
      try { await nav.share({ text: message, title }); return "shared"; } catch { /* cancelado */ }
    }
    await Clipboard.setStringAsync(message);
    return "copied";
  }
  await Share.share({ message, title });
  return "shared";
}

export function confirmAction(message: string): Promise<boolean> {
  if (Platform.OS === "web") return Promise.resolve(typeof window !== "undefined" && window.confirm(message));
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Alert } = require("react-native") as typeof import("react-native");
  return new Promise((resolve) => Alert.alert("Camino+", message, [{ text: "Cancelar", style: "cancel", onPress: () => resolve(false) }, { text: "OK", style: "destructive", onPress: () => resolve(true) }]));
}
