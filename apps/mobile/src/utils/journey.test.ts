import { test } from "node:test";
import assert from "node:assert/strict";
import { route } from "@camino/data";
import { deriveJourney } from "./journey";

const now = Date.parse("2027-05-10T12:00:00");
const first = route.stages[0];
const profile = { pace: "moderate" as const, startDate: null };
const journey = (o = {}) => ({ status: "walking" as const, currentStage: 1, stageStartedAt: now, activeMs: 0, resumedAt: now, completed: [], track: [], ...o });
const at = (i: number, ageMin = 0) => ({ lon: first.geometry[i][0], lat: first.geometry[i][1], accuracy: 10, at: now - ageMin * 60000 });
const mid = Math.floor(first.geometry.length / 2);

test("a meio da etapa, o GPS conta os quilómetros feitos", () => {
  const j = deriveJourney(journey(), profile, at(mid), 0, now);
  assert.ok(j.doneInStageKm > 0 && j.doneInStageKm < first.distanceKm);
  assert.ok(Math.abs(j.doneInStageKm + j.remainingStageKm - first.distanceKm) < 0.2);
  assert.ok(Math.abs(j.totalWalked + j.remainingTotal - route.distanceKm) < 0.2);
});
test("sem GPS não há progresso inventado", () => assert.equal(deriveJourney(journey(), profile, null, 0, now).doneInStageKm, 0));
test("posição com mais de 30 minutos é ignorada", () => assert.equal(deriveJourney(journey(), profile, at(mid, 31), 0, now).doneInStageKm, 0));
test("posição a mais de 2 km do traçado não conta", () => {
  const far = { ...at(mid), lon: at(mid).lon + 0.1 };
  const j = deriveJourney(journey(), profile, far, 0, now);
  assert.equal(j.doneInStageKm, 0);
  assert.ok(j.offRouteM! > 2000);
});
test("antes de começar a etapa o GPS não conta", () => assert.equal(deriveJourney(journey({ status: "planning" }), profile, at(mid), 0, now).doneInStageKm, 0));
test("etapa concluída não é somada duas vezes", () => {
  const done = [{ stage: 1, finishedAt: "", activeMin: null, distanceKm: first.distanceKm }];
  const j = deriveJourney(journey({ status: "stage_done", completed: done }), profile, null, first.distanceKm, now);
  assert.equal(j.totalWalked, +first.distanceKm.toFixed(1));
});
test("dias até à partida", () => {
  assert.equal(deriveJourney(journey({ status: "planning" }), { ...profile, startDate: "2027-05-13" }, null, 0, now).daysToStart, 3);
  assert.equal(deriveJourney(journey({ status: "planning" }), profile, null, 0, now).daysToStart, null);
});
