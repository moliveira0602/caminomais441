import { View } from "react-native";
import { color } from "@/theme";

/** Na web quem se vê é o #preloader de public/index.html, por cima de tudo; aqui fica só o fundo. */
export function Preloader() {
  return <View style={{ flex: 1, backgroundColor: color.surfaceDark }} />;
}

const MAX_WAIT_MS = 10_000;

/**
 * Retira o #preloader quando o primeiro ecrã já tem conteúdo. Estar «pronto» não chega:
 * o código de cada ecrã é descarregado à parte e, até lá, a página estaria em branco.
 */
export function dismissPreloader() {
  const el = document.getElementById("preloader");
  const root = document.getElementById("root");
  if (!el || !root) return;
  const start = performance.now();
  const check = () => {
    if (!root.innerText.trim() && performance.now() - start < MAX_WAIT_MS) { setTimeout(check, 50); return; }
    el.classList.add("done");
    setTimeout(() => el.remove(), 300);
  };
  check();
}
