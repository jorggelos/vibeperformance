"use client";

import { TooltipProvider } from "@/components/ui/tooltip";
import { DATA_STORAGE_KEY, SESSION_COOKIE } from "@/constants/auth";
import { createId } from "@/lib/ids";
import { createSeed } from "@/mocks/seed";
import { authenticate, sessionFromId, sessionFromRole } from "@/services/auth";
import type {
  AppData,
  Athlete,
  AthleteInput,
  CourtInput,
  EventReview,
  Match,
  MatchInput,
  Preferences,
  SessionUser,
  UserRole,
} from "@/types/domain";
import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { Toaster } from "sonner";

interface ActionResult<T> {
  ok: boolean;
  message?: string;
  data?: T;
}

interface AppContextValue {
  user: SessionUser | null;
  data: AppData;
  login: (email: string, password: string) => ActionResult<SessionUser>;
  enterDemo: (role: UserRole) => void;
  logout: () => void;
  createAthlete: (input: AthleteInput) => ActionResult<Athlete>;
  updateAthlete: (id: string, input: AthleteInput) => ActionResult<Athlete>;
  setAthleteStatus: (id: string, status: Athlete["status"]) => void;
  updateAthleteContact: (id: string, patch: Pick<Athlete, "phone" | "city" | "notifyMatches" | "notifyReports">) => void;
  createMatch: (input: MatchInput) => ActionResult<Match>;
  setMatchPublished: (id: string, published: boolean) => void;
  reviewEvent: (eventId: string, review: EventReview) => void;
  updateCoach: (patch: Partial<Pick<AppData["coach"], "name" | "phone" | "arena" | "roleTitle">>) => void;
  updatePreferences: (patch: Partial<Preferences>) => void;
  addCourt: (input: CourtInput) => void;
  updateCourt: (id: string, input: CourtInput) => void;
  removeCourt: (id: string) => ActionResult<null>;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);
const serverData = createSeed();
let clientData: AppData | null = null;

function loadClientData() {
  if (clientData) return clientData;
  const stored = localStorage.getItem(DATA_STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as AppData;
      if (parsed.version === 1 && Array.isArray(parsed.athletes) && Array.isArray(parsed.matches)) {
        parsed.preferences = {
          ...parsed.preferences,
          theme: parsed.preferences?.theme === "light" ? "light" : "dark",
        };
        clientData = parsed;
        return parsed;
      }
    } catch {
      localStorage.removeItem(DATA_STORAGE_KEY);
    }
  }
  clientData = createSeed();
  return clientData;
}

function commit(next: AppData) {
  clientData = next;
  localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("vp-data"));
}

function updateData(recipe: (current: AppData) => AppData) {
  commit(recipe(loadClientData()));
}

function subscribeData(callback: () => void) {
  window.addEventListener("vp-data", callback);
  return () => window.removeEventListener("vp-data", callback);
}

function readCookie(name: string) {
  const row = document.cookie.split("; ").find((item) => item.startsWith(`${name}=`));
  return row ? decodeURIComponent(row.slice(name.length + 1)) : "";
}

function readSession() {
  return sessionFromId(readCookie(SESSION_COOKIE));
}

function subscribeSession(callback: () => void) {
  window.addEventListener("vp-session", callback);
  return () => window.removeEventListener("vp-session", callback);
}

function writeSession(id: string | null) {
  document.cookie = id
    ? `${SESSION_COOKIE}=${encodeURIComponent(id)}; Path=/; Max-Age=604800; SameSite=Lax`
    : `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  window.dispatchEvent(new Event("vp-session"));
}

function toAthlete(input: AthleteInput, current: Athlete | undefined, coachId: string): Athlete {
  return {
    id: current?.id ?? createId("ath"),
    coachId,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || undefined,
    birthDate: input.birthDate || undefined,
    city: input.city?.trim() || undefined,
    status: input.status,
    createdAt: current?.createdAt ?? new Date().toISOString(),
    playStyle: input.playStyle,
    dominantSide: input.dominantSide,
    heightCm: input.heightCm,
    notifyMatches: current?.notifyMatches ?? true,
    notifyReports: current?.notifyReports ?? true,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const data = useSyncExternalStore(subscribeData, loadClientData, () => serverData);
  const user = useSyncExternalStore(subscribeSession, readSession, () => null);
  const theme = data.preferences.theme === "light" ? "light" : "dark";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const value: AppContextValue = {
    user,
    data,
    login: (email, password) => {
      const account = authenticate(email, password);
      if (!account) return { ok: false, message: "E-mail ou senha incorretos." };
      writeSession(account.id);
      return { ok: true, data: account };
    },
    enterDemo: (role) => {
      const account = sessionFromRole(role);
      if (account) writeSession(account.id);
    },
    logout: () => writeSession(null),
    createAthlete: (input) => {
      const email = input.email.trim().toLowerCase();
      if (data.athletes.some((athlete) => athlete.email.toLowerCase() === email)) {
        return { ok: false, message: "Já existe um atleta com este e-mail." };
      }
      const athlete = toAthlete(input, undefined, data.coach.id);
      updateData((current) => ({ ...current, athletes: [athlete, ...current.athletes] }));
      return { ok: true, data: athlete };
    },
    updateAthlete: (id, input) => {
      const currentAthlete = data.athletes.find((athlete) => athlete.id === id);
      if (!currentAthlete) return { ok: false, message: "Atleta não encontrado." };
      const email = input.email.trim().toLowerCase();
      if (data.athletes.some((athlete) => athlete.id !== id && athlete.email.toLowerCase() === email)) {
        return { ok: false, message: "Já existe um atleta com este e-mail." };
      }
      const athlete = toAthlete(input, currentAthlete, data.coach.id);
      updateData((current) => ({
        ...current,
        athletes: current.athletes.map((item) => (item.id === id ? athlete : item)),
      }));
      return { ok: true, data: athlete };
    },
    setAthleteStatus: (id, status) => {
      updateData((current) => ({
        ...current,
        athletes: current.athletes.map((athlete) => (athlete.id === id ? { ...athlete, status } : athlete)),
      }));
    },
    updateAthleteContact: (id, patch) => {
      updateData((current) => ({
        ...current,
        athletes: current.athletes.map((athlete) =>
          athlete.id === id
            ? {
                ...athlete,
                phone: patch.phone?.trim() || undefined,
                city: patch.city?.trim() || undefined,
                notifyMatches: patch.notifyMatches,
                notifyReports: patch.notifyReports,
              }
            : athlete,
        ),
      }));
    },
    createMatch: (input) => {
      const uniqueAthletes = new Set(input.athleteIds);
      const pairIds = [...input.pairA, ...input.pairB];
      const camera = data.cameras.find((item) => item.id === input.cameraId);
      if (uniqueAthletes.size !== 4) return { ok: false, message: "Selecione quatro atletas diferentes." };
      if (new Set(pairIds).size !== 4 || pairIds.some((id) => !uniqueAthletes.has(id))) {
        return { ok: false, message: "As duplas precisam usar os quatro atletas selecionados." };
      }
      if (!camera || camera.courtId !== input.courtId) {
        return { ok: false, message: "A câmera precisa pertencer à quadra escolhida." };
      }
      const scheduledAt = new Date(`${input.date}T${input.time}:00-03:00`);
      if (Number.isNaN(scheduledAt.getTime())) return { ok: false, message: "Data ou horário inválido." };
      const match: Match = {
        id: createId("match"),
        name: input.name.trim(),
        scheduledAt: scheduledAt.toISOString(),
        courtId: input.courtId,
        cameraId: input.cameraId,
        athleteIds: input.athleteIds,
        pairs: [
          { id: createId("pair"), label: "Dupla A", athleteIds: input.pairA, side: "A" },
          { id: createId("pair"), label: "Dupla B", athleteIds: input.pairB, side: "B" },
        ],
        matchStatus: "scheduled",
        analysisStatus: "none",
        sets: [],
        notes: input.notes?.trim() || undefined,
        publishedToAthletes: false,
        durationSec: 1200,
      };
      updateData((current) => ({ ...current, matches: [match, ...current.matches] }));
      return { ok: true, data: match };
    },
    setMatchPublished: (id, published) => {
      updateData((current) => ({
        ...current,
        matches: current.matches.map((match) => (match.id === id ? { ...match, publishedToAthletes: published } : match)),
      }));
    },
    reviewEvent: (eventId, review) => {
      updateData((current) => ({
        ...current,
        events: current.events.map((event) => (event.id === eventId ? { ...event, review } : event)),
      }));
    },
    updateCoach: (patch) => {
      updateData((current) => ({ ...current, coach: { ...current.coach, ...patch } }));
    },
    updatePreferences: (patch) => {
      updateData((current) => ({ ...current, preferences: { ...current.preferences, ...patch } }));
    },
    addCourt: (input) => {
      updateData((current) => ({
        ...current,
        courts: [...current.courts, { id: createId("court"), name: input.name.trim(), location: input.location.trim(), indoor: input.indoor }],
      }));
    },
    updateCourt: (id, input) => {
      updateData((current) => ({
        ...current,
        courts: current.courts.map((court) =>
          court.id === id ? { ...court, name: input.name.trim(), location: input.location.trim(), indoor: input.indoor } : court,
        ),
      }));
    },
    removeCourt: (id) => {
      if (data.matches.some((match) => match.courtId === id)) {
        return { ok: false, message: "Esta quadra já está ligada a partidas e não pode ser removida." };
      }
      updateData((current) => ({
        ...current,
        courts: current.courts.filter((court) => court.id !== id),
        cameras: current.cameras.filter((camera) => camera.courtId !== id),
        preferences:
          current.preferences.defaultCourtId === id
            ? { ...current.preferences, defaultCourtId: current.courts.find((court) => court.id !== id)?.id ?? "" }
            : current.preferences,
      }));
      return { ok: true };
    },
    resetDemo: () => commit(createSeed()),
  };

  return (
    <AppContext.Provider value={value}>
      <TooltipProvider delayDuration={250}>
        {children}
        <Toaster
          theme={theme}
          position="top-center"
          toastOptions={{
            style: {
              background: "var(--surface-elevated)",
              border: "1px solid var(--border)",
              color: "var(--foreground)",
            },
          }}
        />
      </TooltipProvider>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp precisa estar dentro de AppProvider.");
  return context;
}
