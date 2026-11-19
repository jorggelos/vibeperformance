"use client";

import { EmptyState } from "@/components/data-display/empty-state";
import { MatchStatusBadge } from "@/components/data-display/status-badge";
import { SurfaceCard } from "@/components/data-display/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { MatchPlayer } from "@/components/match/match-player";
import { Button } from "@/components/ui/button";
import { CONFIDENCE_THRESHOLD, EVENT_LABEL } from "@/constants/status";
import { formatClock, formatDateTime } from "@/lib/format";
import { athleteById, lowConfidenceEvents, pairNames, statsOfMatch } from "@/services/metrics";
import { useApp } from "@/providers/app-provider";
import { AlertTriangle, Clapperboard } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";

export function AnalysisList() {
  const { data } = useApp();
  const matches = [...data.matches].sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));
  return (
    <div>
      <PageHeader
        eyebrow="Inteligência"
        title="Análise de partidas"
        description="Revise eventos demonstrativos. Nenhum vídeo é processado nesta versão."
      />
      <div className="grid gap-3">
        {matches.map((match) => (
          <Link key={match.id} href={`/match-analysis/${match.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-4">
            <span>
              <span className="block font-medium">{match.name}</span>
              <span className="block text-xs text-muted">{formatDateTime(match.scheduledAt)} · {pairNames(data, match, "A")} x {pairNames(data, match, "B")}</span>
            </span>
            <MatchStatusBadge match={match} />
          </Link>
        ))}
      </div>
    </div>
  );
}

export function AnalysisView() {
  const params = useParams<{ id: string }>();
  const { data, reviewEvent } = useApp();
  const match = data.matches.find((item) => item.id === params.id);
  if (!match) {
    return <EmptyState icon={Clapperboard} title="Análise indisponível" description="A partida não foi encontrada." action={<Button asChild><Link href="/match-analysis">Voltar</Link></Button>} />;
  }
  const events = data.events.filter((event) => event.matchId === match.id).sort((a, b) => a.timeSec - b.timeSec);
  const warnings = lowConfidenceEvents(data, match.id, CONFIDENCE_THRESHOLD);
  const stats = statsOfMatch(data, match.id);

  return (
    <div>
      <PageHeader eyebrow="Análise" title={match.name} description="Leitura demonstrativa preparada para receber o vídeo real da câmera." />
      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-4">
          <MatchPlayer title={match.name} duration={match.durationSec} events={events} />
          <SurfaceCard>
            <h2 className="mb-3 font-semibold">Eventos</h2>
            {events.length === 0 ? (
              <p className="text-sm text-muted">
                {match.analysisStatus === "awaiting_processing"
                  ? "O vídeo está na fila demonstrativa. Nenhum evento foi gerado porque não há processamento real."
                  : "Esta partida ainda não tem eventos identificados."}
              </p>
            ) : (
              <ul className="space-y-2">
                {events.map((event) => (
                  <li key={event.id} className={`rounded-xl border border-border px-3 py-2 ${event.review === "dismissed" ? "opacity-45" : ""}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm">
                        <span className="text-muted tabular-nums">{formatClock(event.timeSec)}</span> · {EVENT_LABEL[event.type]} · {athleteById(data, event.athleteId)?.name}
                      </p>
                      <span className={`text-xs ${event.confidence < CONFIDENCE_THRESHOLD ? "text-warning" : "text-muted"}`}>
                        {Math.round(event.confidence * 100)}% confiança
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{event.label}</p>
                    {event.review ? <p className="mt-1 text-xs text-primary">{event.review === "confirmed" ? "Confirmado pelo treinador" : "Descartado pelo treinador"}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </SurfaceCard>
        </div>
        <div className="space-y-4">
          <SurfaceCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Partida</h2>
              <MatchStatusBadge match={match} />
            </div>
            <p className="text-sm text-muted">{formatDateTime(match.scheduledAt)}</p>
            <p className="mt-3 text-sm">{pairNames(data, match, "A")} x {pairNames(data, match, "B")}</p>
            <div className="mt-4 space-y-2">
              {match.athleteIds.map((id) => (
                <p key={id} className="text-sm">{athleteById(data, id)?.name}</p>
              ))}
            </div>
          </SurfaceCard>
          {warnings.length > 0 ? (
            <SurfaceCard>
              <h2 className="mb-2 flex items-center gap-2 font-semibold">
                <AlertTriangle className="size-4 text-warning" />
                Baixa confiança
              </h2>
              <p className="mb-3 text-sm text-muted">Estes eventos pedem revisão. A confirmação não altera um placar calculado por IA, porque o processamento não existe ainda.</p>
              <div className="space-y-3">
                {warnings.map((event) => (
                  <div key={event.id}>
                    <p className="text-sm">{event.label}</p>
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={() => { reviewEvent(event.id, "confirmed"); toast.success("Evento confirmado"); }}>Confirmar</Button>
                      <Button size="sm" variant="outline" onClick={() => { reviewEvent(event.id, "dismissed"); toast("Evento descartado"); }}>Descartar</Button>
                    </div>
                  </div>
                ))}
              </div>
            </SurfaceCard>
          ) : null}
          <SurfaceCard>
            <h2 className="mb-3 font-semibold">Estatísticas disponíveis</h2>
            {stats.length === 0 ? <p className="text-sm text-muted">O placar detalhado ainda não foi lançado.</p> : (
              <ul className="space-y-2 text-sm">
                {stats.map((row) => (
                  <li key={row.athleteId} className="flex justify-between gap-3">
                    <span>{athleteById(data, row.athleteId)?.name}</span>
                    <span className="text-muted tabular-nums">{row.points} pts · índice {row.performance}</span>
                  </li>
                ))}
              </ul>
            )}
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
