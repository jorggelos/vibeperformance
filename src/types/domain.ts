export type UserRole = "coach" | "athlete";

export type AthleteStatus = "active" | "inactive";

export type PlayStyle = "ataque" | "defesa" | "universal";

export type DominantSide = "direito" | "esquerdo";

export type MatchState = "scheduled" | "in_progress" | "finished";

export type AnalysisState =
  | "none"
  | "awaiting_processing"
  | "in_analysis"
  | "analyzed"
  | "needs_review";

export type EventType = "ace" | "attack" | "defense" | "error" | "point" | "serve";

export type EventReview = "confirmed" | "dismissed";

export type CameraStatus = "online" | "offline" | "maintenance";

export type Density = "comfortable" | "compact";

export interface Coach {
  id: string;
  name: string;
  email: string;
  phone: string;
  arena: string;
  roleTitle: string;
}

export interface Athlete {
  id: string;
  coachId: string;
  name: string;
  email: string;
  phone?: string;
  birthDate?: string;
  city?: string;
  status: AthleteStatus;
  createdAt: string;
  playStyle: PlayStyle;
  dominantSide: DominantSide;
  heightCm?: number;
  notifyMatches: boolean;
  notifyReports: boolean;
}

export interface Court {
  id: string;
  name: string;
  location: string;
  indoor: boolean;
}

export interface Camera {
  id: string;
  name: string;
  courtId: string;
  angle: string;
  status: CameraStatus;
}

export interface Pair {
  id: string;
  label: string;
  athleteIds: [string, string];
  side: "A" | "B";
}

export interface SetScore {
  pairA: number;
  pairB: number;
}

export interface Match {
  id: string;
  name: string;
  scheduledAt: string;
  courtId: string;
  cameraId: string;
  athleteIds: string[];
  pairs: [Pair, Pair];
  matchStatus: MatchState;
  analysisStatus: AnalysisState;
  sets: SetScore[];
  notes?: string;
  publishedToAthletes: boolean;
  coachHighlights?: string;
  durationSec: number;
}

export interface MatchAthleteStats {
  matchId: string;
  athleteId: string;
  points: number;
  aces: number;
  attacks: number;
  attackPoints: number;
  defenses: number;
  successfulDefenses: number;
  errors: number;
  performance: number;
}

export interface MatchEvent {
  id: string;
  matchId: string;
  timeSec: number;
  type: EventType;
  athleteId: string;
  confidence: number;
  label: string;
  review?: EventReview;
}

export interface HeatPoint {
  x: number;
  y: number;
  value: number;
}

export interface MovementMap {
  matchId: string;
  athleteId: string;
  heat: HeatPoint[];
  trajectory: { x: number; y: number }[];
  distanceM: number;
  sprints: number;
  avgSpeedKmh: number;
  zoneAttackPct: number;
}

export interface MonthlyPerformance {
  athleteId: string;
  month: string;
  performance: number;
  offense: number;
  defense: number;
  consistency: number;
}

export interface Preferences {
  theme: "dark" | "light";
  density: Density;
  language: "pt-BR";
  defaultCourtId: string;
  notifyAnalysis: boolean;
  notifyMatches: boolean;
  notifyReports: boolean;
  weeklyDigest: boolean;
}

export interface AppData {
  version: 1;
  coach: Coach;
  athletes: Athlete[];
  matches: Match[];
  courts: Court[];
  cameras: Camera[];
  stats: MatchAthleteStats[];
  events: MatchEvent[];
  movement: MovementMap[];
  monthly: MonthlyPerformance[];
  preferences: Preferences;
}

export interface SessionUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  athleteId?: string;
}

export interface AthleteInput {
  name: string;
  email: string;
  phone?: string;
  birthDate?: string;
  city?: string;
  status: AthleteStatus;
  playStyle: PlayStyle;
  dominantSide: DominantSide;
  heightCm?: number;
}

export interface MatchInput {
  name: string;
  date: string;
  time: string;
  courtId: string;
  cameraId: string;
  athleteIds: string[];
  pairA: [string, string];
  pairB: [string, string];
  notes?: string;
}

export interface CourtInput {
  name: string;
  location: string;
  indoor: boolean;
}
