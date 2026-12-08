import { Platform, Share } from "react-native";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { route, type Stage } from "@camino/data";

/** Gera GPX 1.1 com o traçado (OSM, ODbL — atribuição incluída nos metadados). */
export function buildGpx(stages: Stage[] = route.stages) {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const trk = stages
    .map((s) => `  <trk><name>${esc(`${s.number}. ${s.fromName} → ${s.toName}`)}</name><trkseg>\n${s.geometry.map(([lon, lat]) => `    <trkpt lat="${lat}" lon="${lon}"/>`).join("\n")}\n  </trkseg></trk>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Camino+" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata><name>${esc(route.name)}</name><copyright author="OpenStreetMap contributors"><license>https://opendatacommons.org/licenses/odbl/</license></copyright><link href="${route.source.url}"><text>${esc(route.source.attribution)}</text></link></metadata>
${trk}
</gpx>
`;
}

export async function exportGpx(stages?: Stage[]) {
  await saveFile("camino-plus-portugues-central.gpx", buildGpx(stages), "application/gpx+xml");
}

/** Guarda/partilha um ficheiro de texto: download no browser, folha de partilha no telemóvel. */
export async function saveFile(name: string, content: string, mimeType: string) {
  if (Platform.OS === "web") {
    const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
    const a = document.createElement("a"); a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return;
  }
  try {
    const file = new File(Paths.cache, name);
    file.create({ overwrite: true });
    file.write(content);
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: name });
  } catch {
    await Share.share({ message: content });
  }
}
