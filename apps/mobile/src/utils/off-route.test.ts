import { test } from "node:test";
import assert from "node:assert/strict";
import { initialOffRoute, stepOffRoute } from "./off-route";

const MIN = 60000;
const run = (fixes: [offM: number, minute: number, accuracy?: number][]) => {
  let state = initialOffRoute;
  return fixes.map(([offM, minute, accuracy = 10]) => {
    const r = stepOffRoute(state, { offM, accuracy, at: 1e12 + minute * MIN }, 120);
    state = r.state;
    return r.alert;
  });
};

test("um salto isolado não avisa", () => assert.deepEqual(run([[300, 0], [10, 1], [300, 2]]), [false, false, false]));
test("duas posições fora avisam uma só vez", () => assert.deepEqual(run([[200, 0], [220, 1], [400, 2], [900, 30]]), [false, true, false, false]));
test("GPS pouco preciso é ignorado", () => assert.deepEqual(run([[300, 0, 200], [300, 1, 200]]), [false, false]));
test("entre 60 e 120 m não rearma nem avisa", () => assert.deepEqual(run([[200, 0], [200, 1], [90, 20], [200, 21], [200, 22]]), [false, true, false, false, false]));
test("depois de voltar ao Caminho pode avisar de novo, passados 10 minutos", () => {
  assert.deepEqual(run([[200, 0], [200, 1], [5, 2], [200, 3], [200, 4], [200, 12]]), [false, true, false, false, false, true]);
});
