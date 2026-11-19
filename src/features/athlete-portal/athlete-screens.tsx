"use client";

import { PerformanceLineChart } from "@/components/charts/analytics-charts";
import { EmptyState } from "@/components/data-display/empty-state";
import { MatchStatusBadge } from "@/components/data-display/status-badge";
import { StatCard, SurfaceCard } from "@/components/data-display/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { MatchPlayer } from "@/components/match/match-player";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/forms/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PLAY_STYLE_LABEL } from "@/constants/status";
import { ageFrom, formatDate, formatDateTime, greeting } from "@/lib/format";
import { aggregateStats, athleteRecord, scoreLabel, statsOfAthlete, statsOfMatch, visibleAthleteMatches } from "@/services/metrics";
import { useApp } from "@/providers/app-provider";
import { Clapperboard, Shield, Swords, Target } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

function useOwnAthlete() {
  const { data, user } = useApp();
  return data.athletes.find((athlete) => athlete.id === (user?.athleteId ?? "ath_rafael"));
}

export function AthleteHome() {
  const { data } = useApp();
  const athlete = useOwnAthlete();
  if (!athlete) return <EmptyState icon={Target} title="Perfil indisponível" description="Não encontramos o atleta desta sessão." />;
  const matches = visibleAthleteMatches(data, athlete.id);
  const aggregate = aggregateStats(statsOfAthlete(data, athlete.id).filter((row) => matches.some((match) => match.id === row.matchId)));
  const record = athleteRecord(data, athlete.id);
  const monthly = data.monthly.filter((row) => row.athleteId === athlete.id);
  const highlight = matches.find((match) => match.coachHighlights);

  return (
    <div>
      <PageHeader eyebrow={data.coach.arena} title={greeting(athlete.name)} description={`${PLAY_STYLE_LABEL[athlete.playStyle]} · somente o que o treinador liberou.`} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Índice" value={aggregate.performance || "—"} hint="Partidas liberadas" icon={Target} />
        <StatCard label="Vitórias" value={record.wins} hint={`${record.losses} derrotas`} icon={Swords} />
        <StatCard label="Ataque" value={aggregate.offense ? `${aggregate.offense}%` : "—"} icon={Swords} />
        <StatCard label="Defesa" value={aggregate.defense ? `${aggregate.defense}%` : "—"} icon={Shield} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <SurfaceCard>
          <h2 className="mb-2 font-semibold">Evolução</h2>
          <PerformanceLineChart data={monthly} />
        </SurfaceCard>
        <SurfaceCard>
          <h2 className="font-semibold">Destaque do treinador</h2>
          <p className="mt-3 text-sm text-muted">{highlight?.coachHighlights ?? "Quando o treinador publicar um comentário, ele aparece aqui."}</p>
          {highlight ? <Link href={`/athlete/matches/${highlight.id}`} className="mt-3 inline-block text-sm text-primary">Ver {highlight.name}</Link> : null}
        </SurfaceCard>
      </div>
      <SurfaceCard className="mt-4">
        <h2 className="mb-3 font-semibold">Últimas partidas</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {matches.slice(0, 4).map((match) => (
            <Link key={match.id} href={`/athlete/matches/${match.id}`} className="rounded-xl border border-border px-3 py-3">
              <span className="block font-medium">{match.name}</span>
              <span className="block text-xs text-muted">{formatDateTime(match.scheduledAt)} · {scoreLabel(match)}</span>
            </Link>
          ))}
        </div>
      </SurfaceCard>
      <SurfaceCard className="mt-4">
        <h2 className="mb-3 font-semibold">Vídeos liberados</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {matches.filter((match) => match.analysisStatus === "analyzed").map((match) => (
            <Link key={match.id} href={`/athlete/matches/${match.id}`} className="flex items-center gap-3 rounded-xl border border-border px-3 py-3">
              <Clapperboard className="size-4 text-primary" />
              <span>
                <span className="block text-sm">{match.name}</span>
                <span className="block text-xs text-muted">Prévia da linha do tempo</span>
              </span>
            </Link>
          ))}
        </div>
      </SurfaceCard>
    </div>
  );
}

export function AthleteMatches() {
  const { data } = useApp();
  const athlete = useOwnAthlete();
  if (!athlete) return null;
  const matches = visibleAthleteMatches(data, athlete.id);
  return (
    <div>
      <PageHeader eyebrow="Jogos" title="Minhas partidas" description="A lista mostra apenas partidas que o treinador disponibilizou." />
      {matches.length === 0 ? (
        <EmptyState icon={Swords} title="Nada liberado ainda" description="Quando o treinador publicar uma partida, ela entra aqui." />
      ) : (
        <div className="grid gap-3">
          {matches.map((match) => (
            <Link key={match.id} href={`/athlete/matches/${match.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-4">
              <span>
                <span className="block font-medium">{match.name}</span>
                <span className="block text-xs text-muted">{formatDateTime(match.scheduledAt)} · {scoreLabel(match)}</span>
              </span>
              <MatchStatusBadge match={match} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function AthleteMatchDetail() {
  const params = useParams<{ id: string }>();
  const { data, user } = useApp();
  const athleteId = user?.athleteId ?? "ath_rafael";
  const match = visibleAthleteMatches(data, athleteId).find((item) => item.id === params.id);
  if (!match) {
    return <EmptyState icon={Swords} title="Partida indisponível" description="Ela não foi liberada para o seu perfil." action={<Button asChild><Link href="/athlete/matches">Voltar</Link></Button>} />;
  }
  const stats = statsOfMatch(data, match.id).find((row) => row.athleteId === athleteId);
  const events = data.events.filter((event) => event.matchId === match.id);
  return (
    <div>
      <PageHeader eyebrow="Partida" title={match.name} description={formatDateTime(match.scheduledAt)} />
      <MatchPlayer title={match.name} duration={match.durationSec} events={events} />
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <SurfaceCard>
          <h2 className="font-semibold">Seus números</h2>
          {stats ? (
            <p className="mt-2 text-sm text-muted">{stats.points} pontos · {stats.aces} aces · índice {stats.performance}</p>
          ) : <p className="mt-2 text-sm text-muted">Sem estatística individual nesta partida.</p>}
        </SurfaceCard>
        <SurfaceCard>
          <h2 className="font-semibold">Comentário do treinador</h2>
          <p className="mt-2 text-sm text-muted">{match.coachHighlights ?? "Sem comentário publicado."}</p>
        </SurfaceCard>
      </div>
    </div>
  );
}

export function AthleteProfile() {
  const athlete = useOwnAthlete();
  const { updateAthleteContact } = useApp();
  const [phone, setPhone] = useState(athlete?.phone ?? "");
  const [city, setCity] = useState(athlete?.city ?? "");
  const [notifyMatches, setNotifyMatches] = useState(athlete?.notifyMatches ?? true);
  const [notifyReports, setNotifyReports] = useState(athlete?.notifyReports ?? true);
  if (!athlete) return null;
  const age = ageFrom(athlete.birthDate);

  return (
    <div>
      <PageHeader eyebrow="Conta" title="Meu perfil" description="Você edita contato e avisos. Os dados esportivos ficam com o treinador." />
      <div className="grid gap-4 lg:grid-cols-2">
        <SurfaceCard>
          <dl className="grid gap-3 text-sm">
            <div><dt className="text-xs text-muted">Nome</dt><dd>{athlete.name}</dd></div>
            <div><dt className="text-xs text-muted">E-mail</dt><dd>{athlete.email}</dd></div>
            <div><dt className="text-xs text-muted">Estilo</dt><dd>{PLAY_STYLE_LABEL[athlete.playStyle]} · lado {athlete.dominantSide}</dd></div>
            <div><dt className="text-xs text-muted">Nascimento</dt><dd>{athlete.birthDate ? `${formatDate(athlete.birthDate)}${age ? ` · ${age} anos` : ""}` : "Não informado"}</dd></div>
          </dl>
        </SurfaceCard>
        <SurfaceCard>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (phone && phone.replace(/\D/g, "").length < 10) {
                toast.error("Informe um telefone com DDD ou deixe em branco.");
                return;
              }
              updateAthleteContact(athlete.id, { phone, city, notifyMatches, notifyReports });
              toast.success("Perfil atualizado");
            }}
          >
            <Field label="Telefone" htmlFor="athlete-phone"><Input id="athlete-phone" value={phone} onChange={(event) => setPhone(event.target.value)} /></Field>
            <Field label="Cidade" htmlFor="athlete-city"><Input id="athlete-city" value={city} onChange={(event) => setCity(event.target.value)} /></Field>
            <label className="flex items-center justify-between text-sm">Avisos de partidas <Switch checked={notifyMatches} onCheckedChange={setNotifyMatches} /></label>
            <label className="flex items-center justify-between text-sm">Avisos de relatórios <Switch checked={notifyReports} onCheckedChange={setNotifyReports} /></label>
            <Button type="submit" className="sm:col-span-2 sm:w-fit">Salvar</Button>
          </form>
          <p className="mt-4 text-xs text-muted">A senha demonstrativa continua vibe123 até a autenticação real. Nenhum pedido de troca é enviado.</p>
        </SurfaceCard>
      </div>
    </div>
  );
}
