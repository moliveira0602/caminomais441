/**
 * Quando avisar que o peregrino saiu do traçado, com o ecrã bloqueado. Um salto isolado do GPS não chega:
 * são precisas duas posições seguidas e fiáveis, e só volta a avisar depois de regressar ao Caminho.
 */
export type OffRouteState = { strikes: number; alerted: boolean; lastAlertAt: number };
export const initialOffRoute: OffRouteState = { strikes: 0, alerted: false, lastAlertAt: 0 };

const BACK_M = 60;
const MAX_ACCURACY_M = 50;
const MIN_GAP_MS = 10 * 60 * 1000;

export function stepOffRoute(state: OffRouteState, fix: { offM: number; accuracy: number | null; at: number }, thresholdM: number): { state: OffRouteState; alert: boolean } {
  if (fix.accuracy != null && fix.accuracy > MAX_ACCURACY_M) return { state, alert: false };
  if (fix.offM <= BACK_M) return { state: { ...state, strikes: 0, alerted: false }, alert: false };
  if (fix.offM <= thresholdM) return { state: { ...state, strikes: 0 }, alert: false };
  const strikes = state.strikes + 1;
  const alert = strikes >= 2 && !state.alerted && fix.at - state.lastAlertAt >= MIN_GAP_MS;
  return { state: { strikes, alerted: state.alerted || alert, lastAlertAt: alert ? fix.at : state.lastAlertAt }, alert };
}
