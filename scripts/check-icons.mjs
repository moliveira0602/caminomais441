#!/usr/bin/env node
/**
 * Verifica a biblioteca de ícones Camino+:
 *  1. cada nome semântico da app e do site existe no registo de packages/data/src/icons.ts;
 *  2. nenhum ecrã importa a biblioteca de ícones diretamente (tudo passa pela biblioteca);
 *  3. todos os Icons.<nome> usados existem no registo.
 * Uso: node scripts/check-icons.mjs
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");

const registry = Object.fromEntries(
  [...read("packages/data/src/icons.ts").matchAll(/^\s+"?(\w+)"?:\s*"([A-Za-z]\w*)"/gm)].map((m) => [m[1], m[2]]),
);
const errors = [];

const glyphs = Object.keys(
  Object.fromEntries([...read("packages/data/src/icon-glyphs.ts").matchAll(/^ "(\w+)": \[/gm)].map((m) => [m[1], 1])),
);
const mobile = Object.fromEntries([...read("apps/mobile/src/components/icon.tsx").matchAll(/^\s+(\w+): make\("(\w+)"\)/gm)].map((m) => [m[1], m[2]]));
const web = Object.fromEntries([...read("apps/web/src/components/brand/icons.tsx").matchAll(/^(?:export const|const) (\w+?)(?:Icon)? = \/\*#__PURE__\*\/ make\("(\w+)"\)/gm)].map((m) => [m[2], m[2]]));

for (const [app, map] of [["app", mobile], ["site", web]]) {
  for (const [name, ref] of Object.entries(map)) {
    if (!(name in registry)) errors.push(`${app}: «${name}» não existe no registo`);
    if (name !== ref) errors.push(`${app}: «${name}» aponta para ${ref}`);
  }
  for (const name of Object.keys(registry)) if (!(name in map)) errors.push(`${app}: falta «${name}»`);
}
for (const name of Object.keys(registry)) if (!glyphs.includes(name)) errors.push(`icon-glyphs: falta «${name}» — corra scripts/gen-icons.mjs`);

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|mts)$/.test(f)) out.push(p);
  }
  return out;
}
const libraries = new Set([join(root, "apps/mobile/src/components/icon.tsx"), join(root, "apps/web/src/components/brand/icons.tsx")]);
for (const file of [...walk(join(root, "apps/mobile/src")), ...walk(join(root, "apps/web/src"))]) {
  if (libraries.has(file)) continue;
  const src = readFileSync(file, "utf8");
  if (/from\s+"(lucide-react(-native)?|phosphor-react-native[^"]*|@phosphor-icons\/react[^"]*)"/.test(src)) errors.push(`${relative(root, file)}: importa ícones diretamente do pacote — use a biblioteca Camino+`);
  for (const m of src.matchAll(/Icons\.(\w+)/g)) if (!(m[1] in registry)) errors.push(`${relative(root, file)}: Icons.${m[1]} não existe`);
}

if (errors.length) {
  console.error(`✖ Biblioteca de ícones: ${errors.length} problema(s)\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ Biblioteca de ícones: ${Object.keys(registry).length} ícones, app e site alinhados.`);
