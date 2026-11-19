"use client";

import { PerformanceLineChart } from "@/components/charts/analytics-charts";
import { AthleteAvatar } from "@/components/data-display/athlete-avatar";
import { EmptyState } from "@/components/data-display/empty-state";
import { AthleteStatusBadge, MatchStatusBadge } from "@/components/data-display/status-badge";
import { StatCard, SurfaceCard } from "@/components/data-display/stat-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PLAY_STYLE_LABEL } from "@/constants/status";
import { ageFrom, formatDate, formatDateTime } from "@/lib/format";
import { aggregateStats, athleteRecord, matchesOfAthlete, scoreLabel, statsOfAthlete, statsOfMatch } from "@/services/metrics";
import { useApp } from "@/providers/app-provider";
import { Shield, Swords, Target, TrendingUp, UserRound } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function AthleteDetail() {
  const params = useParams<{ id: string }>();
  const { data, setAthleteStatus } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const athlete = data.athletes.find((item) => item.id === params.id);

  if (!athlete) {
    return <EmptyState icon={UserRound} title="Atleta não encontrado" description="Esse cadastro não está no elenco demonstrativo." action={<Button asChild><Link href="/athletes">Voltar aos atletas</Link></Button>} />;
  }

  const matches = matchesOfAthlete(data, athlete.id);
  const aggregate = aggregateStats(statsOfAthlete(data, athlete.id));
  const record = athleteRecord(data, athlete.id);
  const monthly = data.monthly.filter((row) => row.athleteId === athlete.id);
  const age = ageFrom(athlete.birthDate);
  const nextStatus = athlete.status === "active" ? "inactive" : "active";

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <AthleteAvatar name={athlete.name} className="size-16 text-base" />
          <div>
            <p className="text-[11px] font-medium tracking-[0.16em] text-primary uppercase">Atleta</p>
            <h1 className="text-2xl font-semibold">{athlete.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
              <AthleteStatusBadge status={athlete.status} />
              <span>{PLAY_STYLE_LABEL[athlete.playStyle]}</span>
              <span>Lado {athlete.dominantSide}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="secondary">
            <Link href={`/athletes/${athlete.id}/edit`}>Editar</Link>
          </Button>
          <Button variant="outline" onClick={() => setConfirmOpen(true)}>
            {athlete.status === "active" ? "Desativar" : "Ativar"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Visão geral</TabsTrigger>
          <TabsTrigger value="stats">Estatísticas</TabsTrigger>
          <TabsTrigger value="matches">Partidas</TabsTrigger>
          <TabsTrigger value="evolution">Evolução</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="Índice" value={aggregate.performance || "—"} hint={`${record.wins} vitórias · ${record.losses} derrotas`} icon={Target} />
            <StatCard label="Ataque" value={aggregate.offense ? `${aggregate.offense}%` : "—"} hint={`${aggregate.attackPoints} pontos em ${aggregate.attacks} ataques`} icon={Swords} />
            <StatCard label="Defesa" value={aggregate.defense ? `${aggregate.defense}%` : "—"} hint={`${aggregate.successfulDefenses} defesas certas`} icon={Shield} />
          </div>
          <SurfaceCard className="mt-4">
            <dl className="grid gap-4 sm:grid-cols-2">
              <Info label="E-mail" value={athlete.email} />
              <Info label="Telefone" value={athlete.phone ?? "Não informado"} />
              <Info label="Nascimento" value={athlete.birthDate ? `${formatDate(athlete.birthDate)}${age ? ` · ${age} anos` : ""}` : "Não informado"} />
              <Info label="Cidade" value={athlete.city ?? "Não informada"} />
              <Info label="Altura" value={athlete.heightCm ? `${athlete.heightCm} cm` : "Não informada"} />
              <Info label="Cadastro" value={formatDate(athlete.createdAt)} />
            </dl>
          </SurfaceCard>
        </TabsContent>
        <TabsContent value="stats">
          {aggregate.matches === 0 ? (
            <EmptyState icon={Target} title="Sem estatísticas ainda" description="Os números aparecem quando o atleta entra em partidas finalizadas." />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-surface-elevated text-xs text-muted uppercase">
                  <tr>
                    {["Partida", "Pontos", "Aces", "Ataque", "Defesa", "Erros", "Índice"].map((label) => (
                      <th key={label} className="px-4 py-3 font-medium">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matches.map((match) => {
                    const row = statsOfMatch(data, match.id).find((item) => item.athleteId === athlete.id);
                    if (!row) return null;
                    return (
                      <tr key={match.id} className="border-t border-border">
                        <td className="px-4 py-3">{match.name}</td>
                        <td className="px-4 py-3">{row.points}</td>
                        <td className="px-4 py-3">{row.aces}</td>
                        <td className="px-4 py-3">{row.attacks ? Math.round((row.attackPoints / row.attacks) * 100) : 0}%</td>
                        <td className="px-4 py-3">{row.defenses ? Math.round((row.successfulDefenses / row.defenses) * 100) : 0}%</td>
                        <td className="px-4 py-3">{row.errors}</td>
                        <td className="px-4 py-3">{row.performance}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
        <TabsContent value="matches">
          {matches.length === 0 ? (
            <EmptyState icon={Swords} title="Nenhuma partida" description="Este atleta ainda não foi escalado." />
          ) : (
            <div className="space-y-2">
              {matches.map((match) => (
                <Link key={match.id} href={`/matches/${match.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3">
                  <span>
                    <span className="block font-medium">{match.name}</span>
                    <span className="block text-xs text-muted">{formatDateTime(match.scheduledAt)} · {scoreLabel(match)}</span>
                  </span>
                  <MatchStatusBadge match={match} />
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="evolution">
          {monthly.length === 0 ? (
            <EmptyState icon={TrendingUp} title="Sem série histórica" description="A evolução mensal aparece depois das primeiras análises." />
          ) : (
            <SurfaceCard>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-semibold">Série mensal</h2>
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/athlete-evolution?athlete=${athlete.id}`}>Abrir evolução</Link>
                </Button>
              </div>
              <PerformanceLineChart data={monthly} />
            </SurfaceCard>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{nextStatus === "inactive" ? "Desativar atleta" : "Ativar atleta"}</DialogTitle>
            <DialogDescription>
              {athlete.name} {nextStatus === "inactive" ? "deixa de aparecer como disponível para novas escalações." : "volta a ficar disponível para novas escalações."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancelar</Button>
            <Button
              variant={nextStatus === "inactive" ? "danger" : "default"}
              onClick={() => {
                setAthleteStatus(athlete.id, nextStatus);
                setConfirmOpen(false);
                toast.success(nextStatus === "inactive" ? "Atleta desativado" : "Atleta ativado");
              }}
            >
              Confirmar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-sm">{value}</dd>
    </div>
  );
}
