import { test } from "node:test";
import assert from "node:assert/strict";
import { isEmergency } from "./emergency.ts";

const URGENT = [
  "o meu amigo desmaiou", "estou a sangrar muito", "ele está sangrando", "não consigo respirar", "nao consigo respirar", "acho que parti a perna",
  "estou perdido", "perdi-me na serra", "caí e não me consigo levantar", "torci o tornozelo", "estou ferido", "fui mordido por um cão", "um cão mordeu-me",
  "preciso de ajuda", "ajuda!", "socorro", "chamem uma ambulância", "preciso de um médico", "tenho uma dor no peito", "ataque cardíaco", "golpe de calor", "fui assaltada", "quero morrer",
  "dolor en el pecho", "no puedo respirar", "se ha desmayado", "estoy perdida", "necesito ayuda",
  "chest pain", "I can't breathe", "my friend passed out", "I’m lost", "I think I broke it, injured", "I twisted my ankle", "help me", "heat stroke",
];
const CALM = [
  "qual é a água mais próxima", "onde dormir hoje", "previsão do tempo", "há farmácia em Barcelos?", "preciso de ajuda para planear a etapa",
  "perdi o meu carimbo", "quantos km faltam", "onde posso jantar", "estou cansado", "tenho uma bolha", "posso dividir a etapa?", "que visitar em Tui",
  "where can I sleep", "can you help me to plan", "need help with my plan", "dónde hay agua", "a que horas abre a catedral", "o albergue aceita cães?", "caminho com passos curtos",
];

for (const q of URGENT) test(`urgência: ${q}`, () => assert.equal(isEmergency(q), true));
for (const q of CALM) test(`pergunta normal: ${q}`, () => assert.equal(isEmergency(q), false));
