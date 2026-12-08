#!/usr/bin/env node
/**
 * Fotografias licenciadas do Wikimedia Commons para as localidades do Caminho.
 * Aceita apenas CC0 / domínio público / CC BY / CC BY-SA. Guarda créditos completos
 * (autor, licença, URL da página) em photos.json — obrigatórios na interface.
 * Uso: node scripts/fetch-photos.mjs
 */
import fs from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("packages/data/assets/photos");
const UA = "CaminoPlus-photo-import/0.1 (open content; low volume)";
const QUERIES = [
  { id: "porto", q: "Sé do Porto catedral" },
  { id: "barcelos", q: "Barcelos ponte medieval rio Cávado" },
  { id: "ponte-de-lima", q: "Ponte de Lima ponte romana rio Lima" },
  { id: "tui", title: "File:El río Miño a su paso por la Catedral de Tuy.jpg" },
  { id: "redondela", q: "Redondela viaduto" },
  { id: "caldas-de-reis", q: "Caldas de Reis ponte" },
  { id: "padron", q: "Padrón igrexa de Santiago" },
  { id: "santiago", title: "File:Catedral de Santiago de Compostela, vista desde el parque de la Alameda (2023).jpg" },
  { id: "caminho-galicia", title: "File:Caminho de Santiago na Galícia.jpg" },
  { id: "peregrinos", title: "File:Peregrinos en Figueirido 01.jpg" },
  { id: "caminho-portugues", title: "File:Camino de Santiago - Camino Portugués (2845740343).jpg" },
];
const OK = /^(cc0|public domain|pd|cc by(-sa)? [\d.]+|cc by(-sa)?)/i;
const strip = (s = "") => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await fs.mkdir(OUT, { recursive: true });
const creditsFile = path.join(OUT, "photos.json");
const credits = JSON.parse(await fs.readFile(creditsFile, "utf8").catch(() => "[]"));
async function api(url) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    const text = await res.text();
    if (text.startsWith("{")) return JSON.parse(text);
    console.warn("  limite do Commons, a aguardar…"); await sleep(15000 * (i + 1));
  }
  throw new Error("Commons indisponível");
}
/* --hires: volta a descarregar as MESMAS imagens (mesmo ficheiro, autor e licença) com 2000 px de largura. */
if (process.argv.includes("--hires")) {
  for (const c of credits) {
    const j = await api(`https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(c.title)}&prop=imageinfo&iiprop=url|size&iiurlwidth=2000`);
    const ii = Object.values(j.query?.pages || {})[0]?.imageinfo?.[0];
    if (!ii) { console.warn(`${c.id}: não encontrado`); continue; }
    const img = await fetch(ii.thumburl, { headers: { "User-Agent": UA } });
    if (!img.ok) { console.warn(`${c.id}: HTTP ${img.status}`); continue; }
    await fs.writeFile(path.join(OUT, c.file), Buffer.from(await img.arrayBuffer()));
    c.width = ii.thumbwidth; c.height = ii.thumbheight;
    console.log(`${c.id}: ${ii.thumbwidth}×${ii.thumbheight}`);
    await fs.writeFile(creditsFile, JSON.stringify(credits, null, 2));
    await sleep(3000);
  }
  process.exit(0);
}
for (const { id, q, title } of QUERIES) {
  if (credits.some((c) => c.id === id)) continue;
  const sel = title ? `titles=${encodeURIComponent(title)}` : `generator=search&gsrnamespace=6&gsrlimit=12&gsrsearch=${encodeURIComponent(q + " filetype:bitmap")}`;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&${sel}&prop=imageinfo&iiprop=url|size|extmetadata|mime&iiurlwidth=1400`;
  const j = await api(url);
  const pages = Object.values(j.query?.pages || {}).sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  const pick = pages.find((p) => {
    const ii = p.imageinfo?.[0];
    if (!ii || ii.mime !== "image/jpeg") return false;
    const lic = ii.extmetadata?.LicenseShortName?.value || "";
    return OK.test(lic) && ii.width >= 1200 && ii.width > ii.height * 1.2;
  });
  if (!pick) { console.warn(`${id}: nenhuma imagem com licença adequada`); continue; }
  const ii = pick.imageinfo[0], md = ii.extmetadata;
  const img = await fetch(ii.thumburl, { headers: { "User-Agent": UA } });
  const file = `${id}.jpg`;
  await fs.writeFile(path.join(OUT, file), Buffer.from(await img.arrayBuffer()));
  credits.push({
    id, file, title: pick.title,
    author: strip(md.Artist?.value) || "Desconhecido",
    license: md.LicenseShortName?.value, licenseUrl: md.LicenseUrl?.value || null,
    sourceUrl: ii.descriptionurl, width: ii.thumbwidth, height: ii.thumbheight,
  });
  console.log(`${id}: ${pick.title} — ${md.LicenseShortName?.value}`);
  await fs.writeFile(creditsFile, JSON.stringify(credits, null, 2));
  await sleep(5000);
}
