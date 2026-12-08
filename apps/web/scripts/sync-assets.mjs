// Copia ativos partilhados (fotografias licenciadas, símbolo) de packages/data para public/. Fonte única: packages/data.
import fs from "node:fs/promises";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../../..");
const src = path.join(root, "packages/data/assets");
const dst = path.resolve(import.meta.dirname, "../public");
await fs.mkdir(path.join(dst, "photos"), { recursive: true });
for (const f of await fs.readdir(path.join(src, "photos"))) if (f.endsWith(".jpg")) await fs.copyFile(path.join(src, "photos", f), path.join(dst, "photos", f));
await fs.copyFile(path.join(src, "brand/shell.svg"), path.join(dst, "shell.svg"));
console.log("ativos sincronizados");
