/**
 * Pesquisa de localidades: Photon (komoot) sobre dados do OpenStreetMap, sem chave.
 * O texto escrito (ou a posição) é enviado a este serviço — o ecrã avisa o utilizador.
 */
const BASE = "https://photon.komoot.io";
const TIMEOUT_MS = 9000;

export type Place = { name: string; subtitle: string; lon: number; lat: number };

type Feature = { geometry: { coordinates: [number, number] }; properties: { name?: string; city?: string; district?: string; locality?: string; county?: string; state?: string; country?: string; osm_value?: string; type?: string } };

function toPlace(f: Feature, reverse = false): Place | null {
  const p = f.properties;
  // Na pesquisa inversa o "name" costuma ser uma rua ou um código postal: prefere-se a localidade.
  const place = p.city ?? p.locality ?? p.district ?? p.county;
  const name = reverse ? (place ?? (p.name && !/^\d/.test(p.name) ? p.name : undefined)) : (p.name ?? p.city);
  if (!name) return null;
  const subtitle = [p.state && p.state !== name ? p.state : null, p.country].filter(Boolean).join(", ");
  return { name, subtitle, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] };
}

async function get(url: string) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as { features?: Feature[] };
  } finally {
    clearTimeout(timer);
  }
}

export async function searchPlaces(query: string): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const j = await get(`${BASE}/api/?q=${encodeURIComponent(q)}&limit=6`);
  const seen = new Set<string>();
  return (j.features ?? []).map((f) => toPlace(f)).filter((p): p is Place => {
    if (!p) return false;
    const k = `${p.name}|${p.subtitle}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Nome da localidade de uma posição (null se o serviço não responder). */
export async function reversePlace(lat: number, lon: number): Promise<Place | null> {
  try {
    const j = await get(`${BASE}/reverse?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`);
    const f = j.features?.[0];
    return f ? toPlace(f, true) : null;
  } catch {
    return null;
  }
}
