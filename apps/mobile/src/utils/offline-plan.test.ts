import { test } from "node:test";
import assert from "node:assert/strict";
import { route } from "@camino/data";
import { downloadAll, stageItems, tileKey } from "./offline-plan";

const style = { sprite: "https://m/sprites/ofm", glyphs: "https://m/fonts/{fontstack}/{range}.pbf", sources: {} };
const items = stageItems(route.stages[0], style, "https://m/planet/20260101_x/{z}/{x}/{y}.pbf");

test("a chave do mosaico não depende da versão do mapa", () => {
  assert.equal(tileKey("https://m/planet/A/14/1/2.pbf"), tileKey("https://m/planet/B/14/1/2.pbf"));
});
test("a etapa leva ícones, letras e mosaicos, sem repetidos", () => {
  assert.equal(new Set(items.map(([, k]) => k)).size, items.length);
  assert.ok(items.some(([u]) => u.endsWith("@2x.png")));
  assert.ok(items.some(([u]) => u.includes("Noto%20Sans%20Bold/0-255.pbf")));
  for (const z of [7, 14]) assert.ok(items.some(([, k]) => k.includes(`/planet/_/${z}/`)), `zoom ${z}`);
  assert.ok(items.length < 1500, `demasiados pedidos: ${items.length}`);
});
test("uma falha a meio rejeita o descarregamento", async () => {
  await assert.rejects(downloadAll(items.slice(0, 20), async ([, k]) => { if (k === items[9][1]) throw new Error("rede"); }));
});
