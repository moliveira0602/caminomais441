/**
 * Fotografias reais e licenciadas (Wikimedia Commons). Créditos obrigatórios — ver PhotoCredit.
 * Origem: scripts/fetch-photos.mjs → packages/data/assets/photos/photos.json
 */
import type { ImageSourcePropType } from "react-native";
import credits from "../../../../packages/data/assets/photos/photos.json";

const SOURCES: Record<string, ImageSourcePropType> = {
  porto: require("../../../../packages/data/assets/photos/porto.jpg"),
  barcelos: require("../../../../packages/data/assets/photos/barcelos.jpg"),
  "ponte-de-lima": require("../../../../packages/data/assets/photos/ponte-de-lima.jpg"),
  tui: require("../../../../packages/data/assets/photos/tui.jpg"),
  redondela: require("../../../../packages/data/assets/photos/redondela.jpg"),
  "caldas-de-reis": require("../../../../packages/data/assets/photos/caldas-de-reis.jpg"),
  padron: require("../../../../packages/data/assets/photos/padron.jpg"),
  santiago: require("../../../../packages/data/assets/photos/santiago.jpg"),
  "santiago-obradoiro": require("../../../../packages/data/assets/photos/santiago-obradoiro.jpg"),
  "santiago-obradoiro-wide": require("../../../../packages/data/assets/photos/santiago-obradoiro-wide.jpg"),
  "caminho-galicia": require("../../../../packages/data/assets/photos/caminho-galicia.jpg"),
  peregrinos: require("../../../../packages/data/assets/photos/peregrinos.jpg"),
  "caminho-portugues": require("../../../../packages/data/assets/photos/caminho-portugues.jpg"),
};

export type PhotoCredit = { id: string; author: string; license: string; sourceUrl: string; title: string; note?: string };

/** Foto representativa de cada destino de etapa (destino → foto; fallback paisagem do Caminho). */
const STAGE_PHOTO: Record<string, string> = {
  vilarinho: "porto",
  barcelos: "barcelos",
  "ponte-de-lima": "ponte-de-lima",
  rubiaes: "caminho-galicia",
  tui: "tui",
  "o-porrino": "caminho-portugues",
  redondela: "redondela",
  pontevedra: "peregrinos",
  "caldas-de-reis": "caldas-de-reis",
  padron: "padron",
  santiago: "santiago",
};

export function photo(id: string) {
  const credit = (credits as PhotoCredit[]).find((c) => c.id === id) ?? null;
  return { source: SOURCES[id] ?? SOURCES.peregrinos, credit };
}

export function stagePhoto(toTownId: string) {
  return photo(STAGE_PHOTO[toTownId] ?? "peregrinos");
}
