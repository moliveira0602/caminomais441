/**
 * Deteção de urgências no que o peregrino escreve. Na dúvida, avisa: mostrar o botão 112 a mais
 * custa pouco, falhar uma urgência não tem remédio. Os padrões são escritos sem acentos,
 * porque o texto é normalizado antes (quem escreve com pressa não os usa).
 * Alterar aqui implica acrescentar a frase a emergency.test.ts.
 */
const PATTERNS: string[] = [
  // pedidos de socorro
  "112\\b", "socorro", "s\\.?o\\.?s\\b", "emergen", "urgencia", "urgence", "notfall", "emergenza",
  "(preciso|precisamos) (muito )?de (ajuda|um medico|uma ambulancia)(?! (a|para|com|no|na) (planear|plano|escolher|a app))",
  "ajuda(-me| me)?[ !.]*$", "ajuda urgente", "ambulan", "help me(?! (to )?(plan|choose|with))", "need (urgent )?help(?! (with|to) )", "ayudame", "necesito (ayuda|un medico)(?! (con|para) )", "aidez[- ]moi", "hilfe", "aiuto",
  // consciência e respiração
  "inconsciente", "unconscious", "inconscient", "bewusstlos", "desmai", "desmay", "faint(ed|ing)?\\b", "passed out", "nao acorda", "no despierta", "not waking", "won'?t wake",
  "(nao|no) (consigo|consegue|consigue|puedo|puede) respirar", "falta de ar", "falta de aire", "can'?t breathe", "cannot breathe", "not breathing", "nao respira", "no respira", "sufoc", "engasg", "choking", "atragant",
  // coração, cérebro, alergias
  "dor(es)? (no|de) peito", "dolor (en el|de) pecho", "chest pain", "douleur (a la )?poitrine", "ataque cardiac", "ataque al corazon", "enfarte", "infarto", "heart attack", "\\bavc\\b", "\\bstroke\\b", "ictus", "convuls", "seizure", "anafila", "anaphyla", "reacao alergica", "reaccion alergica", "allergic reaction",
  // trauma e sangue
  "sangr(a|o|e|ou|and|ento)", "hemorrag", "bleed", "acidente", "accidente", "accident", "atropel", "run over", "hit by a", "ferid[oa]", "herid[oa]", "injur(ed|y)", "fratur", "fractur", "broken (leg|arm|ankle|bone)",
  "(parti|partiu|quebrei|quebrou|rompi|me rompi) (a |o |la |el )?(perna|braco|pe|tornozelo|pierna|brazo|pie|tobillo)",
  "torci", "torceu", "me torci", "twisted (my )?ankle", "cai(u)? e ", "me cai y", "i fell and",
  "(nao|no) (me )?(consigo|consegue|consigo me|puedo|puede) (levantar|andar|caminhar|caminar|mexer|mover)", "can'?t (walk|stand|move|get up)",
  // calor, frio, envenenamento, animais
  "golpe de calor", "insolac", "insolation", "heat ?stroke", "hipotermi", "hypothermi", "envenen", "intoxic", "poison",
  "mordid[oa]", "mordedura", "mordeu", "me mordio", "bitten", "dog bite", "picad[oa] (por|de) (uma? )?(cobra|vibora|serpente|serpiente)", "snake ?bite",
  // perdido ou em perigo
  "(estou|estamos|estoy) (muito |muy )?(perdid[oa]s?|em perigo|en peligro)", "perdi-?me", "me perdi", "i'?m lost", "we'?re lost", "in danger",
  "(assalt|agredi|agress|attacked|assaulted)", "me (robaron|atacaron)", "roubaram-?me",
  // risco de vida por intenção
  "suicid", "quero morrer", "quiero morir", "want to die",
];

const RE = new RegExp(`(?:^|[^a-z0-9])(?:${PATTERNS.join("|")})`, "i");

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’`]/g, "'").toLowerCase().replace(/\s+/g, " ").trim();

export function isEmergency(text: string): boolean {
  return RE.test(normalize(text));
}
