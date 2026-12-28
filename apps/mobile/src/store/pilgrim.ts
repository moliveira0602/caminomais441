/**
 * Estado local do peregrino. Privacy by design: tudo fica no dispositivo até existir conta
 * (Supabase — ver ARCHITECTURE.md). Exportável e apagável a partir do Perfil.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AccommodationType, Pace, RouteId } from "@camino/data";
import { loadRoute, route, setActiveRoute } from "@camino/data";

export type JourneyStatus = "planning" | "walking" | "resting" | "stage_done" | "completed";
export type Experience = "first" | "some" | "many";
export type Mood = "great" | "good" | "tired" | "hard";

export type Profile = {
  name: string;
  locale: "pt" | "es" | "en" | "fr" | "de" | "it";
  routeId: RouteId;
  startDate: string | null; // YYYY-MM-DD
  experience: Experience | null;
  dailyKm: number;
  pace: Pace;
  lodging: AccommodationType[];
  accessibility: string[];
  onboarded: boolean;
  /** Foto de perfil (data URI JPEG 384 px) — só neste dispositivo. */
  photo?: string | null;
  demoMode: boolean;
};

export type CompletedStage = { stage: number; finishedAt: string; activeMin: number | null; distanceKm: number };
export type TrackPoint = [number, number, number]; // lon, lat, epoch ms
export type JournalEntry = { id: string; createdAt: string; stage: number | null; title: string; body: string; mood: Mood | null };
export type EmergencyContact = { id: string; name: string; phone: string };
export type Stamp = { id: string; issuer: string; place: string; at: string; stage: number | null; demo: boolean; signature: string | null };
export type LastLocation = { lon: number; lat: number; accuracy: number | null; at: number };

type State = {
  profile: Profile;
  journey: {
    status: JourneyStatus;
    currentStage: number;
    stageStartedAt: number | null;
    activeMs: number; // tempo ativo acumulado na etapa atual (exclui pausas)
    resumedAt: number | null;
    completed: CompletedStage[];
    track: TrackPoint[];
  };
  lastLocation: LastLocation | null;
  journal: JournalEntry[];
  contacts: EmergencyContact[];
  stamps: Stamp[];
  joinedGroups: string[];
  nearbyVisible: boolean;
  restAfterDays: number[];
  dailyBudget: number | null;
  offlineStages: number[];
  favorites: string[];
  /** Itens do kit «Cuidados e alimentação» já colocados na mochila. */
  careChecked: string[];
  /** Ids dos avisos do sino já vistos. */
  readNotifications: string[];
  /** Identificador local e aleatório (não pessoal) usado no QR da credencial. */
  pilgrimId: string;
  /** Progresso guardado das rotas que não estão ativas (cada rota tem a sua jornada). */
  routeState: Record<string, RouteState>;
};
type RouteState = { journey: State["journey"]; offlineStages: number[]; restAfterDays: number[] };

type Actions = {
  setProfile: (p: Partial<Profile>) => void;
  /** Troca de rota: carrega os dados (se preciso), guarda o progresso da atual e recupera o da nova. */
  selectRoute: (id: RouteId) => Promise<void>;
  completeOnboarding: (opts: { alreadyWalkingStage?: number | null }) => void;
  startStage: (n?: number) => void;
  pauseStage: () => void;
  resumeStage: () => void;
  finishStage: () => void;
  nextStage: () => void;
  addTrackPoint: (p: LastLocation) => void;
  setLastLocation: (p: LastLocation) => void;
  addJournal: (e: Omit<JournalEntry, "id" | "createdAt">) => void;
  removeJournal: (id: string) => void;
  addContact: (c: Omit<EmergencyContact, "id">) => void;
  removeContact: (id: string) => void;
  toggleGroup: (id: string) => void;
  setNearbyVisible: (v: boolean) => void;
  toggleRestAfter: (day: number) => void;
  setDailyBudget: (v: number | null) => void;
  markOffline: (stage: number) => void;
  toggleFavorite: (id: string) => void;
  toggleCare: (id: string) => void;
  markNotificationsRead: (ids: string[]) => void;
  resetAll: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const initial: State = {
  profile: {
    name: "",
    locale: "pt",
    routeId: "portugues-central",
    startDate: null,
    experience: null,
    dailyKm: 22,
    pace: "moderate",
    lodging: ["albergue_public", "albergue_private"],
    accessibility: [],
    onboarded: false,
    photo: null,
    demoMode: false,
  },
  journey: { status: "planning", currentStage: 1, stageStartedAt: null, activeMs: 0, resumedAt: null, completed: [], track: [] },
  lastLocation: null,
  journal: [],
  contacts: [],
  stamps: [],
  joinedGroups: [],
  nearbyVisible: false,
  restAfterDays: [],
  dailyBudget: null,
  offlineStages: [],
  favorites: [],
  careChecked: [],
  readNotifications: [],
  pilgrimId: uid(),
  routeState: {},
};

const stageKm = (n: number) => route.stages.find((s) => s.number === n)?.distanceKm ?? 0;

export const usePilgrim = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      setProfile: (p) =>
        set((s) => {
          if (p.routeId && p.routeId !== s.profile.routeId) {
            if (!setActiveRoute(p.routeId)) return {}; // dados ainda não carregados: use selectRoute
            const saved = { ...s.routeState, [s.profile.routeId]: { journey: s.journey, offlineStages: s.offlineStages, restAfterDays: s.restAfterDays } };
            const next = saved[p.routeId] ?? { journey: initial.journey, offlineStages: [], restAfterDays: [] };
            return { profile: { ...s.profile, ...p }, routeState: saved, journey: next.journey, offlineStages: next.offlineStages, restAfterDays: next.restAfterDays };
          }
          return { profile: { ...s.profile, ...p } };
        }),
      selectRoute: async (id) => {
        await loadRoute(id);
        get().setProfile({ routeId: id });
      },
      completeOnboarding: ({ alreadyWalkingStage }) =>
        set((s) => {
          if (!alreadyWalkingStage) return { profile: { ...s.profile, onboarded: true } };
          // Peregrino que já está a caminhar: etapas anteriores marcadas como feitas (sem tempo registado).
          const now = new Date().toISOString();
          const completed = route.stages
            .filter((st) => st.number < alreadyWalkingStage)
            .map((st) => ({ stage: st.number, finishedAt: now, activeMin: null, distanceKm: st.distanceKm }));
          return {
            profile: { ...s.profile, onboarded: true },
            journey: { ...s.journey, status: "walking", currentStage: alreadyWalkingStage, stageStartedAt: Date.now(), resumedAt: Date.now(), activeMs: 0, completed, track: [] },
          };
        }),
      startStage: (n) =>
        set((s) => ({
          journey: { ...s.journey, status: "walking", currentStage: n ?? s.journey.currentStage, stageStartedAt: Date.now(), resumedAt: Date.now(), activeMs: 0, track: [] },
        })),
      pauseStage: () =>
        set((s) => ({
          journey: { ...s.journey, status: "resting", activeMs: s.journey.activeMs + (s.journey.resumedAt ? Date.now() - s.journey.resumedAt : 0), resumedAt: null },
        })),
      resumeStage: () => set((s) => ({ journey: { ...s.journey, status: "walking", resumedAt: Date.now() } })),
      finishStage: () =>
        set((s) => {
          const j = s.journey;
          const active = j.activeMs + (j.resumedAt ? Date.now() - j.resumedAt : 0);
          const completed = [
            ...j.completed.filter((c) => c.stage !== j.currentStage),
            { stage: j.currentStage, finishedAt: new Date().toISOString(), activeMin: active ? Math.round(active / 60000) : null, distanceKm: stageKm(j.currentStage) },
          ].sort((a, b) => a.stage - b.stage);
          const last = j.currentStage >= route.stages.length;
          return { journey: { ...j, status: last ? "completed" : "stage_done", completed, activeMs: 0, resumedAt: null } };
        }),
      nextStage: () =>
        set((s) => ({ journey: { ...s.journey, status: "planning", currentStage: Math.min(route.stages.length, s.journey.currentStage + 1), stageStartedAt: null, track: [] } })),
      addTrackPoint: (p) =>
        set((s) => {
          const tr = s.journey.track;
          const last = tr.at(-1);
          // grava no máximo um ponto a cada 15 s para poupar bateria e armazenamento
          if (last && p.at - last[2] < 15000) return { lastLocation: p };
          return { lastLocation: p, journey: { ...s.journey, track: [...tr, [p.lon, p.lat, p.at] as TrackPoint].slice(-5000) } };
        }),
      setLastLocation: (p) => set({ lastLocation: p }),
      addJournal: (e) => set((s) => ({ journal: [{ ...e, id: uid(), createdAt: new Date().toISOString() }, ...s.journal] })),
      removeJournal: (id) => set((s) => ({ journal: s.journal.filter((e) => e.id !== id) })),
      addContact: (c) => set((s) => ({ contacts: [...s.contacts, { ...c, id: uid() }] })),
      removeContact: (id) => set((s) => ({ contacts: s.contacts.filter((c) => c.id !== id) })),
      toggleGroup: (id) => set((s) => ({ joinedGroups: s.joinedGroups.includes(id) ? s.joinedGroups.filter((g) => g !== id) : [...s.joinedGroups, id] })),
      setNearbyVisible: (v) => set({ nearbyVisible: v }),
      toggleRestAfter: (day) => set((s) => ({ restAfterDays: s.restAfterDays.includes(day) ? s.restAfterDays.filter((d) => d !== day) : [...s.restAfterDays, day] })),
      setDailyBudget: (v) => set({ dailyBudget: v }),
      markOffline: (stage) => set((s) => ({ offlineStages: Array.from(new Set([...s.offlineStages, stage])) })),
      markNotificationsRead: (ids) => set((s) => (ids.length ? { readNotifications: Array.from(new Set([...s.readNotifications, ...ids])).slice(-100) } : {})),
      toggleCare: (id) => set((s) => ({ careChecked: s.careChecked.includes(id) ? s.careChecked.filter((c) => c !== id) : [...s.careChecked, id] })),
      toggleFavorite: (id) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
      resetAll: () => { setActiveRoute(initial.profile.routeId); set({ ...initial, pilgrimId: uid(), routeState: {}, profile: { ...initial.profile, locale: get().profile.locale } }); },
    }),
    { name: "camino-plus/pilgrim/v1", storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      migrate: (saved) => {
        // v1 marcava etapas como disponíveis offline sem guardar o estilo nem as letras do mapa.
        const s = saved as State;
        s.offlineStages = [];
        for (const r of Object.values(s.routeState ?? {})) r.offlineStages = [];
        return s as State & Actions;
      },
    },
  ),
);

/* ───────── seletores derivados ───────── */
export function walkedKm(s: State) {
  const done = s.journey.completed.reduce((a, c) => a + c.distanceKm, 0);
  return +done.toFixed(1);
}
export function activeMinutes(s: State) {
  const j = s.journey;
  return Math.round((j.activeMs + (j.resumedAt ? Date.now() - j.resumedAt : 0)) / 60000);
}
export const useHydrated = () => usePilgrim.persist.hasHydrated();
