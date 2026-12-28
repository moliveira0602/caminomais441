/**
 * Depois de `expo export -p web`: escreve em dist/sw.js a lista de ficheiros a guardar na instalação.
 * Sem isto, um ecrã nunca aberto com rede (o SOS, por exemplo) não abre sem rede.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dist = join(root, "dist");
const read = (p) => readFileSync(join(root, p), "utf8");

// Só os tipos de letra que a app carrega (os pacotes trazem todas as variantes).
const layout = read("src/app/_layout.tsx");
const fonts = new Set(layout.match(/\b[A-Z]\w+_\d{3}\w+/g));

const mapScript = read("src/components/map/map-script.ts");
const version = mapScript.match(/MAPLIBRE_VERSION = "([^"]+)"/)[1];
const external = ["js", "css"].map((ext) => `https://unpkg.com/maplibre-gl@${version}/dist/maplibre-gl.${ext}`);

const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile())
  .map((d) => relative(dist, join(d.parentPath, d.name)).split(sep).join("/"))
  .filter((f) => !["sw.js", "index.html", "metadata.json"].includes(f) && !f.endsWith(".map") && !f.split("/").some((s) => s.startsWith(".")))
  .filter((f) => !f.endsWith(".ttf") || fonts.has(f.split("/").pop().split(".")[0]))
  .sort();

const urls = ["/", ...files.map((f) => new URL(f, "http://x/").pathname), ...external];
const hash = createHash("sha256");
for (const f of ["index.html", ...files]) hash.update(f).update(readFileSync(join(dist, f)));
const id = hash.update(external.join()).digest("hex").slice(0, 12);

const sw = readFileSync(join(root, "public/sw.js"), "utf8")
  .replace('const VERSION = "dev";', `const VERSION = "${id}";`)
  .replace("const PRECACHE = [];", `const PRECACHE = ${JSON.stringify(urls)};`);
if (!sw.includes(id)) throw new Error("sw.js: marcadores VERSION/PRECACHE não encontrados");
writeFileSync(join(dist, "sw.js"), sw);

const bytes = files.reduce((n, f) => n + readFileSync(join(dist, f)).length, 0);
console.log(`sw.js ${id}: ${urls.length} ficheiros, ${(bytes / 1e6).toFixed(1)} MB`);
