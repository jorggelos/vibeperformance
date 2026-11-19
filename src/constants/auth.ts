import type { SessionUser } from "@/types/domain";

export const SESSION_COOKIE = "vp_session";
export const DATA_STORAGE_KEY = "vp-data-v1";
export const SIDEBAR_STORAGE_KEY = "vp-sidebar";
export const DEMO_PASSWORD = "vibe123";

export interface DemoAccount {
  email: string;
  password: string;
  user: SessionUser;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: "carlos.vieira@vibeperformance.app",
    password: DEMO_PASSWORD,
    user: {
      id: "coach_carlos",
      role: "coach",
      name: "Carlos Vieira",
      email: "carlos.vieira@vibeperformance.app",
    },
  },
  {
    email: "rafael.mendes@vibeperformance.app",
    password: DEMO_PASSWORD,
    user: {
      id: "ath_rafael",
      role: "athlete",
      name: "Rafael Mendes",
      email: "rafael.mendes@vibeperformance.app",
      athleteId: "ath_rafael",
    },
  },
];
