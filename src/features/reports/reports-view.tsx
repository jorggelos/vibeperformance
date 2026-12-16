"use client";

import { PerformanceLineChart } from "@/components/charts/analytics-charts";
import { SurfaceCard } from "@/components/data-display/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/format";
import { publicAsset } from "@/lib/utils";
import { aggregateStats, athleteById, matchesInPeriod, periodStart, scoreLabel, statsOfAthlete, statsOfMatch } from "@/services/metrics";
import { evolutionInsights } from "@/services/insights";
import { useApp } from "@/providers/app-provider";
import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Period = "30d" | "90d" | "season";

const periodLabel: Record<Period, string> = {
  "30d": "Últimos 30 dias",
  "90d": "Últimos 90 dias",
  season: "Temporada 2026",
};

export function ReportsView() {
  const { data } = useApp();
  const [period, setPeriod] = useState<Period>("season");
  const [athleteId, setAthleteId] = useState(data.athletes[0]?.id ?? "");
  const [secondId, setSecondId] = useState(data.athletes[1]?.id ?? "");
  const [matchId, setMatchId] = useState(data.matches.find((match) => match.matchStatus === "finished")?.id ?? "");
  const from = periodStart(period);
  const athlete = athleteById(data, athleteId);
  const second = athleteById(data, secondId);
  const matches = athlete ? matchesInPeriod(data.matches.filter((match) => match.athleteIds.includes(athlete.id) && match.matchStatus === "finished"), from) : [];
  const monthly = athlete ? data.monthly.filter((row) => row.athleteId === athlete.id && row.month >= from.toISOString().slice(0, 7)) : [];
  const aggregate = aggregateStats(statsOfAthlete(data, athleteId).filter((row) => matches.some((match) => match.id === row.matchId)));
  const secondMatches = second
    ? matchesInPeriod(
        data.matches.filter((item) => item.athleteIds.includes(second.id) && item.matchStatus === "finished"),
        from,
      )
    : [];
  const secondAggregate = aggregateStats(
    statsOfAthlete(data, secondId).filter((row) => secondMatches.some((item) => item.id === row.matchId)),
  );
  const notes = evolutionInsights(monthly);
  const match = data.matches.find((item) => item.id === matchId);

  const exportPdf = () => {
    toast("Use Salvar como PDF na janela de impressão. A geração no servidor ainda não existe.");
    window.print();
  };

  return (
    <div>
      <PageHeader
        eyebrow="Relatórios"
        title="Relatórios"
        description="Recortes individuais, de partida e comparativos. A exportação abre a impressão do navegador."
        actions={
          <Button className="no-print" onClick={exportPdf}>
            <Download className="size-4" />
            Exportar PDF
          </Button>
        }
      />
      <div className="no-print mb-4 grid gap-2 md:grid-cols-3">
        <NativeSelect value={period} onChange={(event) => setPeriod(event.target.value as Period)} aria-label="Período">
          {Object.entries(periodLabel).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </NativeSelect>
        <NativeSelect value={athleteId} onChange={(event) => setAthleteId(event.target.value)} aria-label="Atleta">
          {data.athletes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </NativeSelect>
        <NativeSelect value={secondId} onChange={(event) => setSecondId(event.target.value)} aria-label="Segundo atleta">
          {data.athletes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </NativeSelect>
      </div>
      <div className="print-area">
        <img src={publicAsset("/brand/logo-wordmark.png")} alt="Vibe Performance" width={240} height={68} className="mb-4 hidden h-12 w-auto print:block" />
        <Tabs defaultValue="individual">
          <TabsList className="no-print">
            <TabsTrigger value="individual">Individual</TabsTrigger>
            <TabsTrigger value="match">Partida</TabsTrigger>
            <TabsTrigger value="compare">Comparação</TabsTrigger>
          </TabsList>
          <TabsContent value="individual">
            <SurfaceCard>
              <h2 className="text-xl font-semibold">{athlete?.name}</h2>
              <p className="text-sm text-muted">{periodLabel[period]} · índice {aggregate.performance || "—"} · ataque {aggregate.offense}% · defesa {aggregate.defense}%</p>
              <PerformanceLineChart data={monthly} />
              <ul className="mt-4 space-y-1 text-sm text-muted">
                {[...notes.highlights, ...notes.attention].map((item) => <li key={item}>{item}</li>)}
              </ul>
              <ul className="mt-4 space-y-1 text-sm">
                {matches.map((item) => <li key={item.id}>{formatDate(item.scheduledAt)} · {item.name} · {scoreLabel(item)}</li>)}
              </ul>
            </SurfaceCard>
          </TabsContent>
          <TabsContent value="match">
            <div className="no-print mb-3">
              <NativeSelect value={matchId} onChange={(event) => setMatchId(event.target.value)} aria-label="Partida do relatório">
                {data.matches.filter((item) => item.matchStatus === "finished").map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </NativeSelect>
            </div>
            {match ? (
              <SurfaceCard>
                <h2 className="text-xl font-semibold">{match.name}</h2>
                <p className="text-sm text-muted">{formatDate(match.scheduledAt)} · {scoreLabel(match)}</p>
                <ul className="mt-4 space-y-2 text-sm">
                  {statsOfMatch(data, match.id).map((row) => (
                    <li key={row.athleteId} className="flex justify-between gap-3">
                      <span>{athleteById(data, row.athleteId)?.name}</span>
                      <span className="text-muted">{row.points} pts · {row.aces} aces · índice {row.performance}</span>
                    </li>
                  ))}
                </ul>
              </SurfaceCard>
            ) : null}
          </TabsContent>
          <TabsContent value="compare">
            <div className="grid gap-4 md:grid-cols-2">
              {[
                { person: athlete, stats: aggregate },
                { person: second, stats: secondAggregate },
              ].map((item) => (
                <SurfaceCard key={item.person?.id}>
                  <h2 className="font-semibold">{item.person?.name}</h2>
                  <p className="mt-2 text-3xl font-semibold tabular-nums">{item.stats.performance || "—"}</p>
                  <p className="text-sm text-muted">Ataque {item.stats.offense}% · Defesa {item.stats.defense}% · {item.stats.matches} partidas no recorte</p>
                </SurfaceCard>
              ))}
            </div>
          </TabsContent>
        </Tabs>
        <p className="mt-4 text-xs text-muted">Relatório demonstrativo. A exportação em PDF no servidor fica pendente para a integração de backend.</p>
      </div>
    </div>
  );
}
