"use client";

import { ComparisonBars, DistributionDonut, MatchesBarChart, PerformanceLineChart } from "@/components/charts/analytics-charts";
import { AthleteAvatar } from "@/components/data-display/athlete-avatar";
import { MatchStatusBadge } from "@/components/data-display/status-badge";
import { StatCard, SurfaceCard } from "@/components/data-display/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { formatDateTime, greeting } from "@/lib/format";
import {
  analysisDistribution,
  featuredAthletes,
  indicatorComparison,
  matchesByMonth,
  overallPerformance,
  pairNames,
  recentActivity,
  scoreLabel,
  squadMonthly,
} from "@/services/metrics";
import { useApp } from "@/providers/app-provider";
import { Activity, ChartNoAxesCombined, Clapperboard, Swords, Users } from "lucide-react";
import Link from "next/link";

export function CoachDashboard() {
  const { data, user } = useApp();
  const awaiting = data.matches.filter((match) =>
    ["awaiting_processing", "in_analysis", "needs_review"].includes(match.analysisStatus),
  ).length;
  const analyzed = data.matches.filter((match) => match.analysisStatus === "analyzed").length;
  const activeAthletes = data.athletes.filter((athlete) => athlete.status === "active").length;
  const featured = featuredAthletes(data);
  const latest = [...data.matches].sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt)).slice(0, 5);
  const activity = recentActivity(data);

  return (
    <div>
      <PageHeader
        eyebrow="Operação"
        title={greeting(user?.name ?? data.coach.name)}
        description={`${data.coach.arena} · visão geral do elenco, das partidas e do que ainda pede análise.`}
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Atletas" value={data.athletes.length} hint={`${activeAthletes} ativos no elenco`} icon={Users} />
        <StatCard label="Partidas" value={data.matches.length} hint="Agenda e jogos já realizados" icon={Swords} />
        <StatCard label="Aguardando análise" value={awaiting} hint="Processamento, análise ou revisão" icon={Clapperboard} />
        <StatCard label="Analisadas" value={analyzed} hint={`Índice geral ${overallPerformance(data)}`} icon={ChartNoAxesCombined} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_0.9fr]">
        <SurfaceCard>
          <div className="mb-2 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Evolução de desempenho</h2>
              <p className="text-xs text-muted">Média mensal do elenco, de junho a novembro.</p>
            </div>
          </div>
          <PerformanceLineChart data={squadMonthly(data)} />
        </SurfaceCard>
        <SurfaceCard>
          <h2 className="font-semibold">Distribuição das análises</h2>
          <p className="mb-2 text-xs text-muted">Situação atual das partidas cadastradas.</p>
          <DistributionDonut data={analysisDistribution(data)} />
        </SurfaceCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <SurfaceCard>
          <h2 className="font-semibold">Histórico de partidas</h2>
          <p className="mb-2 text-xs text-muted">Volume mensal na arena.</p>
          <MatchesBarChart data={matchesByMonth(data)} />
        </SurfaceCard>
        <SurfaceCard>
          <h2 className="font-semibold">Comparativo de indicadores</h2>
          <p className="mb-2 text-xs text-muted">Ataque e defesa dos atletas com mais volume.</p>
          <ComparisonBars data={indicatorComparison(data)} />
        </SurfaceCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <SurfaceCard>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Últimas partidas</h2>
            <Link href="/matches" className="text-sm text-primary hover:underline">
              Ver todas
            </Link>
          </div>
          <div className="space-y-2">
            {latest.map((match) => (
              <Link key={match.id} href={`/matches/${match.id}`} className="flex flex-col gap-2 rounded-xl px-2 py-2 transition hover:bg-foreground/5 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{match.name}</span>
                  <span className="block text-xs text-muted">
                    {formatDateTime(match.scheduledAt)} · {pairNames(data, match, "A")} x {pairNames(data, match, "B")} · {scoreLabel(match)}
                  </span>
                </span>
                <MatchStatusBadge match={match} />
              </Link>
            ))}
          </div>
        </SurfaceCard>
        <div className="space-y-4">
          <SurfaceCard>
            <h2 className="mb-3 font-semibold">Atletas em destaque</h2>
            <div className="space-y-3">
              {featured.map(({ athlete, aggregate }) => (
                <Link key={athlete.id} href={`/athletes/${athlete.id}`} className="flex items-center gap-3 rounded-xl transition hover:bg-foreground/5">
                  <AthleteAvatar name={athlete.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{athlete.name}</span>
                    <span className="block text-xs text-muted">{aggregate.matches} partidas com estatística</span>
                  </span>
                  <span className="text-lg font-semibold tabular-nums">{aggregate.performance}</span>
                </Link>
              ))}
            </div>
          </SurfaceCard>
          <SurfaceCard>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              <Activity className="size-4 text-primary" />
              Atividades recentes
            </h2>
            <ul className="space-y-3">
              {activity.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} className="block rounded-xl hover:bg-foreground/5">
                    <span className="block text-sm">{item.title}</span>
                    <span className="block text-xs text-muted">
                      {formatDateTime(item.at)} · {item.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
