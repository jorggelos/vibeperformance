import type { AnalysisState, EventType, MatchState, PlayStyle } from "@/types/domain";

export const CONFIDENCE_THRESHOLD = 0.7;

export const PLAY_STYLE_LABEL: Record<PlayStyle, string> = {
  ataque: "Ataque",
  defesa: "Defesa",
  universal: "Universal",
};

export const MATCH_STATE_LABEL: Record<MatchState, string> = {
  scheduled: "Agendada",
  in_progress: "Em andamento",
  finished: "Finalizada",
};

export const ANALYSIS_STATE_LABEL: Record<AnalysisState, string> = {
  none: "Sem análise",
  awaiting_processing: "Aguardando processamento",
  in_analysis: "Em análise",
  analyzed: "Analisada",
  needs_review: "Revisão necessária",
};

export type StatusTone = "neutral" | "primary" | "success" | "warning" | "danger";

export const MATCH_STATE_TONE: Record<MatchState, StatusTone> = {
  scheduled: "neutral",
  in_progress: "warning",
  finished: "neutral",
};

export const ANALYSIS_STATE_TONE: Record<AnalysisState, StatusTone> = {
  none: "neutral",
  awaiting_processing: "warning",
  in_analysis: "primary",
  analyzed: "success",
  needs_review: "danger",
};

export const EVENT_LABEL: Record<EventType, string> = {
  ace: "Ace",
  attack: "Ataque",
  defense: "Defesa",
  error: "Erro",
  point: "Ponto",
  serve: "Saque",
};
