#!/usr/bin/env node
/**
 * Camino+ — importação de dados reais do Caminho Português Central (Porto → Santiago).
 *
 * Fontes (ver DATA_SOURCES.md):
 *  - Geometria: OpenStreetMap, relação 12786090 "Caminho Português de Santiago",
 *    obtida via API pública do Waymarked Trails (dados © OpenStreetMap contributors, ODbL 1.0).
 *  - Localidades das etapas: Nominatim (OSM, ODbL). Respeita 1 pedido/segundo.
 *  - Altimetria: Open-Meteo Elevation API (Copernicus DEM GLO-90, CC BY 4.0).
 *  - POIs: OpenStreetMap via Overpass API (ODbL). Se o serviço falhar, o ficheiro fica vazio
 *    e o erro é registado — nunca são gerados POIs fictícios.
 *
 * As distâncias das etapas são CALCULADAS sobre a geometria importada, não copiadas de guias.
 *
 * Uso: node scripts/import-camino.mjs [--skip-pois] [--skip-elevation]
 */
import fs from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.resolve("packages/data/data");
const UA = "CaminoPlus-data-import/0.1 (open data import; low volume)";
const RELATION_ID = 12786090;
const args = new Set(process.argv.slice(2));
const today = new Date().toISOString().slice(0, 10);

/** Localidades de fim de etapa (divisão tradicional em 11 etapas a partir da Sé do Porto). */
const STAGE_TOWNS = [
  { id: "porto", name: "Porto", q: "Sé do Porto, Porto, Portugal", country: "PT" },
  { id: "vilarinho", name: "Vilarinho", q: "Vilarinho, Vila do Conde, Portugal", country: "PT" },
  { id: "barcelos", name: "Barcelos", q: "Barcelos, Braga, Portugal", country: "PT" },
  { id: "ponte-de-lima", name: "Ponte de Lima", q: "Ponte de Lima, Ponte de Lima, Portugal", country: "PT" },
  { id: "rubiaes", name: "Rubiães", q: "Rubiães, Paredes de Coura, Portugal", country: "PT" },
  { id: "tui", name: "Tui", q: "Catedral de Tui", country: "ES" },
  { id: "o-porrino", name: "O Porriño", q: "O Porriño, Concello do Porriño", country: "ES" },
  { id: "redondela", name: "Redondela", q: "Redondela, Concello de Redondela", country: "ES" },
  { id: "pontevedra", name: "Pontevedra", q: "Praza da Peregrina, Pontevedra", country: "ES" },
  { id: "caldas-de-reis", name: "Caldas de Reis", q: "Igrexa de Santa María, Caldas de Reis", country: "ES" },
  { id: "padron", name: "Padrón", q: "Igrexa de Santiago, Padrón", country: "ES" },
  { id: "santiago", name: "Santiago de Compostela", q: "Catedral de Santiago de Compostela, España", country: "ES" },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const R = 6371008.8;
const rad = (d) => (d * Math.PI) / 180;
function hav([lon1, lat1], [lon2, lat2]) {
  const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
const merc = ([x, y]) => [
  +((x / 6378137) * (180 / Math.PI)).toFixed(6),
  +((2 * Math.atan(Math.exp(y / 6378137)) - Math.PI / 2) * (180 / Math.PI)).toFixed(6),
];

async function getJSON(url, init = {}, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { ...init, headers: { "User-Agent": UA, ...(init.headers || {}) } });
      if (res.ok) return await res.json();
      console.warn(`  HTTP ${res.status} ${url.slice(0, 90)}`);
    } catch (e) {
      console.warn(`  erro de rede: ${e.message}`);
    }
    await sleep(2000 * (i + 1));
  }
  throw new Error(`Falhou: ${url.slice(0, 120)}`);
}

/* ---------------- 1. Geometria ---------------- */
function collectWays(node, out) {
  if (!node) return;
  if (node.route_type === "base") out.push(node.geometry.coordinates.map(merc));
  else if (node.route_type === "route" || node.route_type === "linear") {
    for (const c of node.main || []) collectWays(c, out);
    for (const c of node.ways || []) collectWays(c, out);
  } else if (node.route_type === "split") for (const c of node.forward || []) collectWays(c, out);
}

function chain(ways) {
  // Orienta cada via para que comece junto ao fim da anterior.
  const line = [...ways[0]];
  const first = ways[1];
  if (first && Math.min(hav(line[0], first[0]), hav(line[0], first.at(-1))) < Math.min(hav(line.at(-1), first[0]), hav(line.at(-1), first.at(-1)))) line.reverse();
  let maxGap = 0, gaps = 0;
  for (const w of ways.slice(1)) {
    const end = line.at(-1);
    const seg = hav(end, w[0]) <= hav(end, w.at(-1)) ? w : [...w].reverse();
    const gap = hav(end, seg[0]);
    if (gap > 50) gaps++;
    maxGap = Math.max(maxGap, gap);
    line.push(...(gap < 1 ? seg.slice(1) : seg));
  }
  return { line, gaps, maxGap };
}

function cumulative(line) {
  const c = [0];
  for (let i = 1; i < line.length; i++) c.push(c[i - 1] + hav(line[i - 1], line[i]));
  return c;
}

function nearestIndex(line, p, from = 0) {
  let best = -1, bd = Infinity;
  for (let i = from; i < line.length; i++) {
    const d = hav(line[i], p);
    if (d < bd) { bd = d; best = i; }
  }
  return { index: best, distance: bd };
}

function simplify(points, tol) {
  // Douglas–Peucker em metros (aproximação equiretangular local).
  if (points.length < 3) return points;
  const toXY = ([lon, lat]) => [rad(lon) * R * Math.cos(rad(lat)), rad(lat) * R];
  const xy = points.map(toXY);
  const keep = new Uint8Array(points.length); keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let idx = -1, md = 0;
    const [ax, ay] = xy[a], [bx, by] = xy[b];
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let i = a + 1; i < b; i++) {
      const t = Math.max(0, Math.min(1, ((xy[i][0] - ax) * dx + (xy[i][1] - ay) * dy) / L));
      const d = Math.hypot(xy[i][0] - (ax + t * dx), xy[i][1] - (ay + t * dy));
      if (d > md) { md = d; idx = i; }
    }
    if (md > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return points.filter((_, i) => keep[i]);
}

/* ---------------- 3. Altimetria ---------------- */
async function elevationProfile(line, cum, stepM = 250) {
  const samples = [];
  let j = 0;
  for (let d = 0; d <= cum.at(-1); d += stepM) {
    while (j < cum.length - 2 && cum[j + 1] < d) j++;
    samples.push({ d, p: line[j] });
  }
  const out = [];
  for (let i = 0; i < samples.length; i += 100) {
    const batch = samples.slice(i, i + 100);
    const lat = batch.map((s) => s.p[1]).join(","), lon = batch.map((s) => s.p[0]).join(",");
    const j2 = await getJSON(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`);
    j2.elevation.forEach((e, k) => out.push([Math.round(batch[k].d), Math.round(e)]));
    await sleep(10000);
  }
  return out; // [distanciaMetros, altitudeMetros]
}

/* ---------------- 4. POIs ---------------- */
const OVERPASS = ["https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
const POI_FILTERS = {
  accommodation: ['nwr["tourism"~"^(hostel|guest_house|hotel|apartment|chalet|alpine_hut)$"]', 1500],
  water: ['nwr["amenity"="drinking_water"]', 300],
  pharmacy: ['nwr["amenity"="pharmacy"]', 1500],
  hospital: ['nwr["amenity"~"^(hospital|clinic)$"]', 3000],
  church: ['nwr["amenity"="place_of_worship"]["religion"="christian"]', 400],
  restaurant: ['nwr["amenity"~"^(restaurant|cafe)$"]', 400],
  supermarket: ['nwr["shop"~"^(supermarket|convenience)$"]', 800],
  heritage: ['nwr["historic"~"^(monument|castle|monastery|church|bridge|archaeological_site|wayside_cross)$"]', 400],
};

function classifyAccommodation(t) {
  const n = (t.name || "").toLowerCase();
  if (/albergue|alberg|pilgrim|peregrino/.test(n) || t.pilgrimage === "yes") return t.operator_type === "public" || /municipal|xunta|público|publico/.test(n) ? "albergue_public" : "albergue_private";
  return { hostel: "hostel", hotel: "hotel", guest_house: "guest_house", apartment: "local_lodging", chalet: "rural", alpine_hut: "albergue_private" }[t.tourism] || "other";
}

function poiFromElement(el, category) {
  const t = el.tags || {};
  const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
  if (lat == null) return null;
  if (category !== "water" && !t.name) return null;
  return {
    id: `osm-${el.type}-${el.id}`,
    category,
    subtype: category === "accommodation" ? classifyAccommodation(t) : (t.amenity || t.shop || t.historic || null),
    name: t.name || null,
    lon: +lon.toFixed(6), lat: +lat.toFixed(6),
    phone: t.phone || t["contact:phone"] || null,
    website: t.website || t["contact:website"] || null,
    email: t.email || t["contact:email"] || null,
    openingHours: t.opening_hours || null,
    address: [t["addr:street"], t["addr:housenumber"], t["addr:city"]].filter(Boolean).join(" ") || null,
    wheelchair: t.wheelchair || null,
    beds: t.beds ? Number(t.beds) || null : null,
    source: "OpenStreetMap", license: "ODbL-1.0", osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    updatedAt: today, verification: "community", confidence: t.name ? 0.7 : 0.5,
  };
}

function categorize(t) {
  if (t.tourism && /^(hostel|guest_house|hotel|apartment|chalet|alpine_hut)$/.test(t.tourism)) return "accommodation";
  if (t.amenity === "drinking_water") return "water";
  if (t.amenity === "pharmacy") return "pharmacy";
  if (t.amenity === "hospital" || t.amenity === "clinic") return "hospital";
  if (t.amenity === "place_of_worship") return "church";
  if (t.amenity === "restaurant" || t.amenity === "cafe") return "restaurant";
  if (t.shop === "supermarket" || t.shop === "convenience") return "supermarket";
  if (t.historic) return "heritage";
  return null;
}

async function overpass(q) {
  for (const ep of OVERPASS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(ep, { method: "POST", body: new URLSearchParams({ data: q }), headers: { "User-Agent": UA } });
        const text = await res.text();
        if (res.ok && text.startsWith("{")) return JSON.parse(text);
        console.warn(`    ${ep.split("/")[2]}: HTTP ${res.status} ${text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 140)}`);
      } catch (e) { console.warn(`    ${ep.split("/")[2]}: ${e.message}`); }
      await sleep(8000 * (attempt + 1));
    }
  }
  return null;
}

async function fetchPois(stageLines) {
  const all = new Map();
  const missing = [];
  await fs.mkdir(".cache/pois", { recursive: true });
  for (const [i, seg] of stageLines.entries()) {
    const poly = simplify(seg, 400).map(([lon, lat]) => `${lat.toFixed(5)},${lon.toFixed(5)}`).join(",");
    let n = 0;
    for (const [category, [filter, radius]] of Object.entries(POI_FILTERS)) {
      const cacheFile = `.cache/pois/${i + 1}-${category}.json`;
      let data = JSON.parse(await fs.readFile(cacheFile, "utf8").catch(() => "null"));
      if (!data) {
        data = await overpass(`[out:json][timeout:90];${filter}(around:${radius},${poly});out center tags;`);
        if (data) await fs.writeFile(cacheFile, JSON.stringify(data));
        await sleep(1500);
      }
      if (!data) { console.warn(`  etapa ${i + 1} ${category}: sem dados`); missing.push({ stage: i + 1, category }); continue; }
      for (const el of data.elements) {
        const p = poiFromElement(el, category);
        if (p && !all.has(p.id)) { all.set(p.id, p); n++; }
      }
    }
    console.log(`  etapa ${i + 1}: ${n} POIs`);
  }
  return { pois: [...all.values()], missing };
}

/* ---------------- main ---------------- */
async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  console.log("1/4 geometria OSM…");
  const det = await getJSON(`https://hiking.waymarkedtrails.org/api/v1/details/relation/${RELATION_ID}`);
  const ways = []; collectWays(det.route, ways);
  const { line: full, gaps, maxGap } = chain(ways);
  console.log(`  ${ways.length} vias, ${full.length} pontos, lacunas>50m: ${gaps}, maior: ${Math.round(maxGap)} m`);

  console.log("2/4 localidades (Nominatim)…");
  const towns = [];
  for (const t of STAGE_TOWNS) {
    const settlement = t.country === "PT" && !/Sé do Porto/.test(t.q) ? "&featureType=settlement" : "";
    const r = await getJSON(`https://nominatim.openstreetmap.org/search?format=json&limit=1${settlement}&q=${encodeURIComponent(t.q)}`);
    if (!r[0]) throw new Error(`Localidade não encontrada: ${t.q}`);
    towns.push({ ...t, point: [+(+r[0].lon).toFixed(6), +(+r[0].lat).toFixed(6)] });
    await sleep(1200);
  }
  // Corta a linha a partir do Porto e garante sentido Porto → Santiago.
  let line = full;
  const s0 = nearestIndex(line, towns[0].point), sN = nearestIndex(line, towns.at(-1).point);
  line = s0.index < sN.index ? line.slice(s0.index, sN.index + 1) : line.slice(sN.index, s0.index + 1).reverse();
  const cum = cumulative(line);
  let from = 0;
  for (const t of towns) {
    const n = nearestIndex(line, t.point, from);
    t.routeIndex = n.index; t.snapDistanceM = Math.round(n.distance); t.km = +(cum[n.index] / 1000).toFixed(1);
    from = n.index;
    console.log(`  ${t.name.padEnd(24)} km ${String(t.km).padStart(6)}  (a ${t.snapDistanceM} m do traçado)`);
  }

  let profile = [];
  if (!args.has("--skip-elevation")) {
    console.log("3/4 altimetria (Open-Meteo)…");
    const cacheFile = path.resolve(".cache/elevation-" + Math.round(cum.at(-1)) + ".json");
    try { profile = JSON.parse(await fs.readFile(cacheFile, "utf8")); console.log("  (cache)"); }
    catch {
      try { profile = await elevationProfile(line, cum); await fs.mkdir(".cache", { recursive: true }); await fs.writeFile(cacheFile, JSON.stringify(profile)); }
      catch (e) { console.warn("  altimetria indisponível:", e.message); }
    }
  }

  const stages = [];
  for (let i = 0; i < towns.length - 1; i++) {
    const a = towns[i], b = towns[i + 1];
    const seg = line.slice(a.routeIndex, b.routeIndex + 1);
    const startM = cum[a.routeIndex], endM = cum[b.routeIndex];
    const prof = profile.filter(([d]) => d >= startM && d <= endM).map(([d, e]) => [Math.round(d - startM), e]);
    let up = 0, down = 0;
    for (let k = 1; k < prof.length; k++) { const dz = prof[k][1] - prof[k - 1][1]; if (dz > 0) up += dz; else down -= dz; }
    const distanceKm = +((endM - startM) / 1000).toFixed(1);
    stages.push({
      id: `pc-${String(i + 1).padStart(2, "0")}`,
      number: i + 1,
      from: a.id, to: b.id, fromName: a.name, toName: b.name,
      distanceKm, startKm: a.km, endKm: b.km,
      ascentM: prof.length ? Math.round(up) : null,
      descentM: prof.length ? Math.round(down) : null,
      maxElevationM: prof.length ? Math.max(...prof.map((p) => p[1])) : null,
      profile: prof,
      geometry: simplify(seg, 8),
    });
  }

  const route = {
    id: "portugues-central",
    name: "Caminho Português Central",
    from: "Porto", to: "Santiago de Compostela",
    distanceKm: +(cum.at(-1) / 1000).toFixed(1),
    verification: "osm_community",
    note: "Traçado comunitário OpenStreetMap. Não é um traçado oficial certificado; confirme sempre a sinalização (setas amarelas) no terreno.",
    source: { name: "OpenStreetMap / Waymarked Trails", relation: RELATION_ID, url: `https://www.openstreetmap.org/relation/${RELATION_ID}`, license: "ODbL-1.0", attribution: "© OpenStreetMap contributors" },
    elevationSource: profile.length ? { name: "Open-Meteo Elevation API (Copernicus DEM GLO-90)", license: "CC BY 4.0", sampleStepM: 250 } : null,
    importedAt: today,
    quality: { osmWays: ways.length, gapsOver50m: gaps, maxGapM: Math.round(maxGap) },
    towns: towns.map(({ id, name, country, point, km, snapDistanceM }) => ({ id, name, country, point, km, snapDistanceM })),
    stages,
  };
  await fs.writeFile(path.join(OUT_DIR, "portugues-central.json"), JSON.stringify(route));
  console.log(`  → ${stages.length} etapas, ${route.distanceKm} km`);

  if (!args.has("--skip-pois")) {
    console.log("4/4 POIs (Overpass)…");
    const { pois, missing } = await fetchPois(stages.map((st) => line.slice(towns[st.number - 1].routeIndex, towns[st.number].routeIndex + 1)));
    // Distância ao traçado e km de referência
    const coarse = simplify(line, 30), coarseCum = cumulative(coarse);
    for (const p of pois) {
      const n = nearestIndex(coarse, [p.lon, p.lat]);
      p.distanceToRouteM = Math.round(n.distance); p.routeKm = +(coarseCum[n.index] / 1000).toFixed(1);
    }
    pois.sort((a, b) => a.routeKm - b.routeKm);
    await fs.writeFile(path.join(OUT_DIR, "pois-portugues-central.json"), JSON.stringify({ importedAt: today, source: "OpenStreetMap (Overpass API)", license: "ODbL-1.0", attribution: "© OpenStreetMap contributors", count: pois.length, missing, pois }));
    console.log(`  → ${pois.length} POIs; em falta: ${missing.length} (etapa/categoria) — volte a correr o script para completar`);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
