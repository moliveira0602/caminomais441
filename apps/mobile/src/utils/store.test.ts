import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { route, setActiveRoute } from "@camino/data";
import { usePilgrim, walkedKm } from "@/store/pilgrim";

const s = () => usePilgrim.getState();
beforeEach(() => { setActiveRoute("portugues-central"); s().resetAll(); });

test("começar, pausar, retomar e terminar uma etapa", () => {
  s().startStage(); assert.equal(s().journey.status, "walking");
  s().pauseStage(); assert.equal(s().journey.status, "resting");
  s().resumeStage(); s().finishStage();
  assert.equal(s().journey.status, "stage_done");
  assert.equal(walkedKm(s()), +route.stages[0].distanceKm.toFixed(1));
  s().nextStage(); assert.equal(s().journey.currentStage, 2);
});
test("repetir uma etapa não a conta duas vezes", () => {
  for (let i = 0; i < 2; i++) { s().startStage(1); s().finishStage(); }
  assert.equal(s().journey.completed.length, 1);
});
test("a última etapa termina a peregrinação", () => {
  s().startStage(route.stages.length); s().finishStage();
  assert.equal(s().journey.status, "completed");
});
test("quem já vai a caminho fica com as etapas anteriores feitas", () => {
  s().completeOnboarding({ alreadyWalkingStage: 4 });
  assert.deepEqual(s().journey.completed.map((c) => c.stage), [1, 2, 3]);
});
test("trocar de rota guarda o progresso de cada uma", async () => {
  s().startStage(3);
  await s().selectRoute("ingles");
  assert.equal(s().journey.currentStage, 1);
  await s().selectRoute("portugues-central");
  assert.equal(s().journey.currentStage, 3);
});
test("a atualização para a versão 2 desmarca os mapas incompletos", async () => {
  const migrate = usePilgrim.persist.getOptions().migrate!;
  const out = (await migrate({ offlineStages: [1], routeState: { frances: { offlineStages: [2] } } }, 1)) as unknown as { offlineStages: number[]; routeState: Record<string, { offlineStages: number[] }> };
  assert.deepEqual(out.offlineStages, []);
  assert.deepEqual(out.routeState.frances.offlineStages, []);
});
