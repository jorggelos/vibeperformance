"use client";

import { PerformanceLineChart } from "@/components/charts/analytics-charts";
import { EmptyState } from "@/components/data-display/empty-state";
import { SurfaceCard } from "@/components/data-display/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { NativeSelect } from "@/components/ui/input";
import { formatDate, formatMonth } from "@/lib/format";
import { athleteRecord, matchesOfAthlete, scoreLabel } from "@/services/metrics";
import { evolutionInsights } from "@/services/insights";
import { useApp } from "@/providers/app-provider";
import { TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export function EvolutionView({ lockedAthleteId }: { lockedAthleteId?: string }) {
  const { data } = useApp();
  const params = useSearchParams();
  const requested = lockedAthleteId ?? params.get("athlete") ?? "";
  const options = data.athletes.filter((athlete) => athlete.status === "active" || athlete.id === requested);
  const [athleteId, setAthleteId] = useState(options.find((athlete) => athlete.id === requested)?.id ?? options[0]?.id ?? "");
  const [range, setRange] = useState<"3" | "6">("6");
  const selected = lockedAthleteId || athleteId;
  const rows = useMemo(() => {
    const series = data.monthly.filter((row) => row.athleteId === selected).sort((a, b) => a.month.localeCompare(b.month));
    return range === "3" ? series.slice(-3) : series;
  }, [data.monthly, range, selected]);
  const athlete = data.athletes.find((item) => item.id === selected);
  const notes = evolutionInsights(rows);
  const record = athlete ? athleteRecord(data, athlete.id) : { wins: 0, losses: 0 };
  const previous = rows.length >= 2 ? rows[rows.length - 2] : undefined;
  const latest = rows[rows.length - 1];

  if (!athlete) {
    return <EmptyState icon={TrendingUp} title="Nenhum atleta" description="Cadastre um atleta para ver a série." />;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Evolução"
        title={lockedAthleteId ? "Minha evolução" : "Athlete Evolution"}
        description="Os textos abaixo são lidos da série fictícia. Não há um modelo de inteligência artificial gerando estes comentários."
        actions={
          lockedAthleteId ? null : (
            <NativeSelect value={selected} onChange={(event) => setAthleteId(event.target.value)} aria-label="Selecionar atleta">
              {options.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </NativeSelect>
          )
        }
      />
      <div className="mb-4 flex gap-2">
        {(["3", "6"] as const).map((value) => (
          <button
            key={value}
            type="button"
            className={`h-9 rounded-lg border px-3 text-sm ${range === value ? "border-primary bg-primary/10" : "border-border text-muted"}`}
            onClick={() => setRange(value)}
          >
            {value} meses
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={TrendingUp} title="Sem histórico" description="Este atleta ainda não tem meses na série demonstrativa." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
          <SurfaceCard>
            <h2 className="font-semibold">{athlete.name}</h2>
            <p className="mb-2 text-xs text-muted">
              {record.wins} vitórias e {record.losses} derrotas nas partidas finalizadas.
              {latest && previous ? ` Último mês ${latest.performance}, anterior ${previous.performance}.` : ""}
            </p>
            <PerformanceLineChart data={rows} />
          </SurfaceCard>
          <div className="space-y-4">
            <SurfaceCard>
              <h2 className="font-semibold">Destaques da evolução</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {notes.highlights.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </SurfaceCard>
            <SurfaceCard>
              <h2 className="font-semibold">Pontos de atenção</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {notes.attention.length === 0 ? <li>Nenhum ponto crítico neste recorte.</li> : notes.attention.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </SurfaceCard>
          </div>
          <SurfaceCard className="xl:col-span-2">
            <h2 className="mb-3 font-semibold">Histórico de indicadores</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-xs text-muted uppercase">
                  <tr>
                    {["Mês", "Performance", "Ataque", "Defesa", "Regularidade"].map((label) => <th key={label} className="px-3 py-2 font-medium">{label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.month} className="border-t border-border">
                      <td className="px-3 py-2">{formatMonth(row.month)}</td>
                      <td className="px-3 py-2">{row.performance}</td>
                      <td className="px-3 py-2">{row.offense}</td>
                      <td className="px-3 py-2">{row.defense}</td>
                      <td className="px-3 py-2">{row.consistency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3 className="mt-5 mb-2 font-medium">Partidas do atleta</h3>
            <ul className="space-y-1 text-sm text-muted">
              {matchesOfAthlete(data, athlete.id).slice(0, 5).map((match) => (
                <li key={match.id}>{formatDate(match.scheduledAt)} · {match.name} · {scoreLabel(match)}</li>
              ))}
            </ul>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
