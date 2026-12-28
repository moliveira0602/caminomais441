import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTE_CATALOG, buildPlan, loadRoute, locateOnStage, route, setActiveRoute } from "@camino/data";

const available = ROUTE_CATALOG.filter((r) => r.status === "available");

for (const r of available) {
  test(`${r.name}: dados completos para estar disponível`, async () => {
    const b = await loadRoute(r.id);
    assert.ok(b.route.stages.every((s) => s.ascentM != null && s.profile.length > 0), "altimetria em todas as etapas");
    for (const category of ["water", "pharmacy", "accommodation"]) assert.ok(b.poisMeta.pois.some((p) => p.category === category), category);
  });
  test(`${r.name}: o plano cobre todas as etapas, por ordem e sem repetir`, async () => {
    await loadRoute(r.id); setActiveRoute(r.id);
    for (const dailyKm of [10, 22, 40]) {
      const plan = buildPlan({ dailyKm, pace: "moderate" });
      assert.deepEqual(plan.flatMap((d) => d.stages), route.stages.map((s) => s.number));
      assert.ok(plan.every((d) => d.stages.length === 1 || d.distanceKm <= dailyKm * 1.15 + 0.1), `dia demasiado longo (${dailyKm})`);
    }
    setActiveRoute("portugues-central");
  });
}

test("dias de descanso e datas seguidas", () => {
  const plan = buildPlan({ dailyKm: 25, pace: "moderate", startDate: "2027-05-30", restAfterDays: [2] });
  assert.equal(plan[2].kind, "rest");
  assert.deepEqual(plan.map((d) => d.day), plan.map((_, i) => i + 1));
  assert.deepEqual(plan.slice(0, 3).map((d) => d.date), ["2027-05-30", "2027-05-31", "2027-06-01"]);
});

test("posição sobre o traçado: desvio nulo e quilómetros crescentes", () => {
  const s = route.stages[0];
  const km = [0, 0.25, 0.5, 0.75, 1].map((f) => locateOnStage(s, s.geometry[Math.floor(f * (s.geometry.length - 1))]));
  assert.ok(km.every((x) => x.offRouteM <= 1));
  assert.ok(km.every((x, i) => !i || x.doneKm > km[i - 1].doneKm));
});
