/**
 * Seguimento da etapa com o ecrã bloqueado (iOS/Android). Usa só a permissão «durante a utilização»:
 * é iniciado pelo peregrino com a app aberta, mostra o indicador do sistema e para quando a etapa para.
 * Não existe no Expo Go: aí a app continua a seguir apenas em primeiro plano.
 * Este módulo tem de ser importado no arranque, para a tarefa estar definida quando o sistema a chamar.
 */
import { AppState, Platform } from "react-native";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { OFF_ROUTE_THRESHOLD_M, activeRouteId, getStage, loadRoute, locateOnStage, setActiveRoute } from "@camino/data";
import { translate } from "@/i18n";
import { usePilgrim } from "@/store/pilgrim";
import { initialOffRoute, stepOffRoute } from "@/utils/off-route";
import { color } from "@/theme";

const TASK = "camino-stage-tracking";
const CHANNEL = "off-route";
let offRoute = initialOffRoute;

/** Sem isto, uma posição recebida no arranque era gravada por cima dos dados guardados. */
const hydrated = () =>
  new Promise<void>((resolve) => {
    if (usePilgrim.persist.hasHydrated()) return resolve();
    const unsubscribe = usePilgrim.persist.onFinishHydration(() => { unsubscribe(); resolve(); });
  });

/** Carregado só quando é preciso: no Expo Go o módulo de notificações queixa-se ao ser importado. */
const notifications = () => import("expo-notifications");

TaskManager.defineTask<{ locations: Location.LocationObject[] }>(TASK, async ({ data, error }) => {
  if (error || !data?.locations.length) return;
  await hydrated();
  const { profile, journey } = usePilgrim.getState();
  if (journey.status !== "walking") return stopTracking();
  if (activeRouteId !== profile.routeId) { await loadRoute(profile.routeId); setActiveRoute(profile.routeId); }
  const stage = getStage(journey.currentStage);
  if (!stage) return;

  for (const pos of data.locations) {
    const point = { lon: pos.coords.longitude, lat: pos.coords.latitude, accuracy: pos.coords.accuracy ?? null, at: pos.timestamp };
    usePilgrim.getState().addTrackPoint(point);
    const { offRouteM } = locateOnStage(stage, [point.lon, point.lat]);
    const step = stepOffRoute(offRoute, { offM: offRouteM, accuracy: point.accuracy, at: point.at }, OFF_ROUTE_THRESHOLD_M);
    offRoute = step.state;
    // Com a app à vista, o mapa já mostra o aviso.
    if (step.alert && AppState.currentState !== "active") {
      const N = await notifications();
      await N.scheduleNotificationAsync({
        content: { title: translate(profile.locale, "notif.offRoute"), body: translate(profile.locale, "notif.offRouteBody"), sound: true },
        trigger: Platform.OS === "android" ? { channelId: CHANNEL } : null,
      }).catch(() => {});
    }
  }
});

async function prepareNotifications() {
  const N = await notifications();
  if (Platform.OS === "android") await N.setNotificationChannelAsync(CHANNEL, { name: translate(usePilgrim.getState().profile.locale, "notif.offRoute"), importance: N.AndroidImportance.HIGH });
  await N.requestPermissionsAsync();
}

/** Devolve false se o dispositivo não permitir (Expo Go, permissão recusada): fica o seguimento em primeiro plano. */
export async function startTracking(): Promise<boolean> {
  try {
    if (!(await Location.getForegroundPermissionsAsync()).granted) return false;
    if (await Location.hasStartedLocationUpdatesAsync(TASK)) return true;
    await prepareNotifications().catch(() => {}); // sem notificações o percurso grava-se na mesma
    const { locale } = usePilgrim.getState().profile;
    offRoute = initialOffRoute;
    await Location.startLocationUpdatesAsync(TASK, {
      accuracy: Location.Accuracy.High,
      distanceInterval: 20,
      timeInterval: 10000,
      activityType: Location.ActivityType.Fitness,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: translate(locale, "tracking.title"),
        notificationBody: translate(locale, "tracking.body"),
        notificationColor: color.primary,
      },
    });
    return true;
  } catch {
    return false;
  }
}

export async function stopTracking(): Promise<void> {
  try {
    if (await Location.hasStartedLocationUpdatesAsync(TASK)) await Location.stopLocationUpdatesAsync(TASK);
  } catch {
    /* sem seguimento em segundo plano neste dispositivo */
  }
}
