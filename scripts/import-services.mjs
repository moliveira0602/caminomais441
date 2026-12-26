#!/usr/bin/env node
/**
 * Camino+ — serviços ao longo de uma rota (táxis, transportes, lavandarias, bicicletas, equipamento, comércio local),
 * a partir do OpenStreetMap (Overpass). Complementa import-route.mjs sem tocar em pois-<rota>.json:
 * escreve packages/data/data/services-<rota>.json (mesmo formato), que a app junta aos restantes pontos.
 * Uso: node scripts/import-services.mjs <id-da-rota>      (ex.: portugues-central, ingles, frances, norte)
 * Retomável: cada etapa fica em .cache/<rota>/services/. Nunca se geram dados fictícios; sem dados, a categoria fica vazia.
 */
import fs from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.resolve("packages/data/data");
const UA = "CaminoPlus-data-import/0.2 (open data import; low volume)";
const ROUTE_ID = process.argv[2];
if (!ROUTE_ID) { console.error("Indique o id da rota, ex.: node scripts/import-services.mjs ingles"); process.exit(1); }
const CACHE = path.resolve(".cache", ROUTE_ID, "services");
const today = new Date().toISOString().slice(0, 10);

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

const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"];

/** Um único pedido por etapa, com raios próprios de cada tipo (metros à volta do traçado). */
const UNION = [
  ['nwr["amenity"="taxi"]', 1500],
  ['nwr["railway"~"^(station|halt)$"]["name"]', 2500],
  ['nwr["amenity"="bus_station"]', 2500],
  ['nwr["shop"~"^(laundry|dry_cleaning)$"]', 1500],
  ['nwr["amenity"="laundry"]', 1500],
  ['nwr["shop"="bicycle"]', 2500],
  ['nwr["amenity"="bicycle_repair_station"]', 800],
  ['nwr["shop"~"^(outdoor|sports)$"]', 3000],
  ['nwr["shop"~"^(bakery|greengrocer|butcher|deli|farm|cheese|pastry)$"]', 600],
];

function categorize(t) {
  if (t.amenity === "taxi") return "taxi";
  if (t.railway === "station" || t.railway === "halt") return "transport";
  if (t.amenity === "bus_station") return "transport";
  if (t.shop === "laundry" || t.shop === "dry_cleaning" || t.amenity === "laundry") return "laundry";
  if (t.shop === "bicycle" || t.amenity === "bicycle_repair_station") return "bike";
  if (t.shop === "outdoor" || t.shop === "sports") return "gear";
  if (/^(bakery|greengrocer|butcher|deli|farm|cheese|pastry)$/.test(t.shop || "")) return "local";
  return null;
}

function poiFromElement(el) {
  const t = el.tags || {};
  const category = categorize(t);
  if (!category) return null;
  const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
  if (lat == null) return null;
  // Praças de táxis e postos de reparação de bicicletas raramente têm nome; o resto só vale com nome.
  if (!t.name && category !== "taxi" && !(category === "bike" && t.amenity === "bicycle_repair_station")) return null;
  const subtype = t.railway ? "train" : t.amenity === "bus_station" ? "bus" : (t.amenity || t.shop || null);
  return {
    id: `osm-${el.type}-${el.id}`,
    category, subtype,
    name: t.name || null,
    lon: +lon.toFixed(6), lat: +lat.toFixed(6),
    phone: t.phone || t["contact:phone"] || null,
    website: t.website || t["contact:website"] || null,
    email: t.email || t["contact:email"] || null,
    openingHours: t.opening_hours || null,
    address: [t["addr:street"], t["addr:housenumber"], t["addr:city"]].filter(Boolean).join(" ") || null,
    wheelchair: t.wheelchair || null,
    source: "OpenStreetMap", license: "ODbL-1.0", osmUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    updatedAt: today, verification: "community", confidence: t.name ? 0.7 : 0.5,
  };
}

async function overpass(q) {
  for (const ep of OVERPASS) {
    for (let attempt = 0; attempt < 1; attempt++) {
      try {
        const res = await fetch(ep, { method: "POST", body: new URLSearchParams({ data: q }), headers: { "User-Agent": UA }, signal: AbortSignal.timeout(100000) });
        const text = await res.text();
        if (res.ok && text.startsWith("{")) return JSON.parse(text);
        console.warn(`    ${ep.split("/")[2]}: HTTP ${res.status} ${text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 140)}`);
      } catch (e) { console.warn(`    ${ep.split("/")[2]}: ${e.message}`); }
      await sleep(2500);
    }
  }
  return null;
}


async function main() {
  const route = JSON.parse(await fs.readFile(path.join(OUT_DIR, `${ROUTE_ID}.json`), "utf8"));
  await fs.mkdir(CACHE, { recursive: true });
  const line = [];
  for (const st of route.stages) line.push(...(line.length ? st.geometry.slice(1) : st.geometry));
  const coarse = simplify(line, 30), coarseCum = cumulative(coarse);
  const all = new Map(), missing = [];
  const write = async (done) => {
    const pois = [...all.values()].map((p) => { const n = nearestIndex(coarse, [p.lon, p.lat]); return { ...p, distanceToRouteM: Math.round(n.distance), routeKm: +(coarseCum[n.index] / 1000).toFixed(1) }; });
    pois.sort((x, y) => x.routeKm - y.routeKm);
    await fs.writeFile(path.join(OUT_DIR, `services-${ROUTE_ID}.json`), JSON.stringify({ importedAt: today, source: "OpenStreetMap (Overpass API)", license: "ODbL-1.0", attribution: "© OpenStreetMap contributors", count: pois.length, complete: done && missing.length === 0, missing, pois }));
  };
  for (const st of route.stages) {
    const poly = simplify(st.geometry, 400).map(([lon, lat]) => `${lat.toFixed(5)},${lon.toFixed(5)}`).join(",");
    const cacheFile = path.join(CACHE, `${st.number}.json`);
    let data = JSON.parse(await fs.readFile(cacheFile, "utf8").catch(() => "null"));
    if (!data) {
      data = await overpass(`[out:json][timeout:120];(${UNION.map(([f, r]) => `${f}(around:${r},${poly});`).join("")});out center tags;`);
      if (data) await fs.writeFile(cacheFile, JSON.stringify(data));
      await sleep(1500);
    }
    if (!data) { console.warn(`  etapa ${st.number}: sem dados`); missing.push({ stage: st.number }); }
    else for (const el of data.elements) { const p = poiFromElement(el); if (p && !all.has(p.id)) all.set(p.id, p); }
    console.log(`  etapa ${st.number}/${route.stages.length}: ${all.size} serviços`);
    await write(st.number === route.stages.length);
  }
  const by = {}; for (const p of all.values()) by[p.category] = (by[p.category] || 0) + 1;
  console.log(`→ ${all.size} serviços; em falta: ${missing.length} etapa(s)`, JSON.stringify(by));
}

main().catch((e) => { console.error(e); process.exit(1); });
