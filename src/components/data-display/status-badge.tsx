import { Badge } from "@/components/ui/badge";
import {
  ANALYSIS_STATE_LABEL,
  ANALYSIS_STATE_TONE,
  MATCH_STATE_LABEL,
  MATCH_STATE_TONE,
} from "@/constants/status";
import type { Match } from "@/types/domain";

export function MatchStatusBadge({ match }: { match: Match }) {
  if (match.matchStatus !== "finished") {
    return <Badge tone={MATCH_STATE_TONE[match.matchStatus]}>{MATCH_STATE_LABEL[match.matchStatus]}</Badge>;
  }
  return <Badge tone={ANALYSIS_STATE_TONE[match.analysisStatus]}>{ANALYSIS_STATE_LABEL[match.analysisStatus]}</Badge>;
}

export function AthleteStatusBadge({ status }: { status: "active" | "inactive" }) {
  return status === "active" ? <Badge tone="success">Ativo</Badge> : <Badge tone="neutral">Inativo</Badge>;
}
