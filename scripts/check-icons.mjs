#!/usr/bin/env node
/**
 * Verifica a biblioteca de ícones Camino+:
 *  1. cada nome semântico da app e do site aponta para o componente Phosphor definido em packages/data/src/icons.ts;
 *  2. nenhum ecrã importa a biblioteca de ícones diretamente (tudo passa pela biblioteca);
 *  3. todos os Icons.<nome> usados existem no registo.
 * Uso: node scripts/check-icons.mjs
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");

const registry = Object.fromEntries(
  [...read("packages/data/src/icons.ts").matchAll(/^\s+"?(\w+)"?:\s*"([A-Z]\w*)"/gm)].map((m) => [m[1], m[2]]),
);
const errors = [];

const mobile = Object.fromEntries([...read("apps/mobile/src/components/icon.tsx").matchAll(/^\s+(\w+): withDefaults\((\w+)Icon\)/gm)].map((m) => [m[1], m[2]]));
const webSrc = read("apps/web/src/components/brand/icons.tsx");
const web = Object.fromEntries([...webSrc.matchAll(/^export const (\w+) = \/\*#__PURE__\*\/ withDefaults\((\w+)Icon\)/gm)].map((m) => [m[1], m[2]]));
const del = webSrc.match(/const deleteIcon = \/\*#__PURE__\*\/ withDefaults\((\w+)Icon\)/);
if (del) web.delete = del[1];

for (const [app, map] of [["app", mobile], ["site", web]]) {
  for (const [name, glyph] of Object.entries(map)) {
    if (!(name in registry)) errors.push(`${app}: «${name}» não existe no registo`);
    else if (registry[name] !== glyph) errors.push(`${app}: «${name}» usa ${glyph}, o registo define ${registry[name]}`);
  }
  for (const name of Object.keys(registry)) if (!(name in map)) errors.push(`${app}: falta «${name}»`);
}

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
