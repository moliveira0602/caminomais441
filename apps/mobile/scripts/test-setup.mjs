/** O AsyncStorage usa o localStorage do browser; nos testes basta um em memória. */
const data = new Map();
const localStorage = {
  getItem: (k) => data.get(k) ?? null,
  setItem: (k, v) => void data.set(k, String(v)),
  removeItem: (k) => void data.delete(k),
};
globalThis.window = { localStorage };
