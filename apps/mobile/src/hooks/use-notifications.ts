import { useCallback, useMemo } from "react";
import { OFF_ROUTE_THRESHOLD_M, route } from "@camino/data";
import type { Href } from "expo-router";
import { useJourney } from "@/hooks/use-journey";
import { useWeather, weatherAdvisories } from "@/hooks/use-weather";
import { useT } from "@/i18n";
import { usePilgrim } from "@/store/pilgrim";

export type AppNotification = { id: string; kind: "weather" | "offRoute" | "departure" | "done"; title: string; body: string; href: Href; unread: boolean };

/**
 * Avisos do sino. Não há servidor de notificações: cada aviso nasce de dados reais que a app já tem
 * (previsão do tempo, GPS, plano e jornada) e desaparece quando deixa de ser verdade.
 * O `id` identifica a ocorrência (dia, etapa), para um aviso lido não voltar a contar.
 */
export function useNotifications() {
  const { t } = useT();
  const j = useJourney();
  const s = j.stage;
  const startedAt = usePilgrim((st) => st.journey.stageStartedAt);
  const startDate = usePilgrim((st) => st.profile.startDate);
  const read = usePilgrim((st) => st.readNotifications);
  const markRead = usePilgrim((st) => st.markNotificationsRead);
  const [lon, lat] = s.geometry.at(-1)!;
  const { data } = useWeather(lat, lon, s.toName);

  const items = useMemo(() => {
    const out: Omit<AppNotification, "unread">[] = [];
    const leg = `${route.id}-${s.number}`;
    if (j.status === "walking" && j.offRouteM != null && j.offRouteM > OFF_ROUTE_THRESHOLD_M) {
      out.push({ id: `off-${leg}-${startedAt}`, kind: "offRoute", title: t("notif.offRoute"), body: t("notif.offRouteBody"), href: "/mapa" });
    }
    if (j.status === "planning" && (j.daysToStart === 0 || j.daysToStart === 1)) {
      out.push({ id: `start-${route.id}-${startDate}-${j.daysToStart}`, kind: "departure", title: t(j.daysToStart ? "notif.startTomorrow" : "notif.startToday"), body: t("notif.startBody", { n: s.number, from: s.fromName, to: s.toName }), href: "/caminho" });
    }
    // Tempo: só quando a etapa é para agora (a caminhar, em pausa, ou partida até amanhã / sem data marcada).
    const soon = j.status === "walking" || j.status === "resting" || (j.status === "planning" && (j.daysToStart == null || j.daysToStart <= 1));
    if (data && soon) {
      for (const key of weatherAdvisories(data)) {
        out.push({ id: `${key}-${leg}-${data.daily[0].date}`, kind: "weather", title: t("notif.weather", { place: s.toName }), body: t(key), href: `/etapa/${s.number}` as Href });
      }
    }
    if (j.status === "stage_done") out.push({ id: `done-${leg}`, kind: "done", title: t("notif.stageDone", { n: s.number }), body: t("notif.stageDoneBody", { to: s.toName }), href: "/diario" });
    if (j.status === "completed") out.push({ id: `completed-${route.id}`, kind: "done", title: t("notif.completed"), body: t("notif.completedBody"), href: "/diario" });
    return out.map((n) => ({ ...n, unread: !read.includes(n.id) }));
  }, [j, s, data, read, startDate, startedAt, t]);

  const markAllRead = useCallback(() => markRead(items.filter((n) => n.unread).map((n) => n.id)), [items, markRead]);
  return { items, unread: items.filter((n) => n.unread).length, markAllRead };
}
