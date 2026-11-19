"use client";

import { FutvoleiCourt } from "@/components/court/futvolei-court";
import { EmptyState } from "@/components/data-display/empty-state";
import { StatCard, SurfaceCard } from "@/components/data-display/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { NativeSelect } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatDate } from "@/lib/format";
import { useApp } from "@/providers/app-provider";
import { Activity, Radar, Route, Timer } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";

export function TrackingView() {
  const { data } = useApp();
  const params = useSearchParams();
  const finished = data.matches.filter((match) => match.matchStatus === "finished");
  const initialMatch = params.get("match");
  const [matchId, setMatchId] = useState(finished.find((match) => match.id === initialMatch)?.id ?? finished[0]?.id ?? "");
  const match = finished.find((item) => item.id === matchId);
  const participants = data.athletes.filter((athlete) => match?.athleteIds.includes(athlete.id));
  const [athleteId, setAthleteId] = useState(participants[0]?.id ?? "");
  const [compareId, setCompareId] = useState("");
  const [showHeat, setShowHeat] = useState(true);
  const [showTrajectory, setShowTrajectory] = useState(true);

  const activeAthlete = participants.some((athlete) => athlete.id === athleteId) ? athleteId : participants[0]?.id ?? "";
  const primary = data.movement.find((item) => item.matchId === matchId && item.athleteId === activeAthlete);
  const secondary = data.movement.find((item) => item.matchId === matchId && item.athleteId === compareId && compareId !== activeAthlete);

  return (
    <div>
      <PageHeader
        eyebrow="Movimentação"
        title="Player Tracking"
        description="Mapa demonstrativo da quadra. As trajetórias não vêm de um rastreamento real."
      />
      <div className="mb-4 grid gap-2 md:grid-cols-3">
        <NativeSelect value={matchId} onChange={(event) => setMatchId(event.target.value)} aria-label="Filtrar por partida">
          {finished.map((item) => (
            <option key={item.id} value={item.id}>{item.name} · {formatDate(item.scheduledAt)}</option>
          ))}
        </NativeSelect>
        <NativeSelect value={activeAthlete} onChange={(event) => setAthleteId(event.target.value)} aria-label="Selecionar atleta">
          {participants.map((athlete) => (
            <option key={athlete.id} value={athlete.id}>{athlete.name}</option>
          ))}
        </NativeSelect>
        <NativeSelect value={compareId} onChange={(event) => setCompareId(event.target.value)} aria-label="Comparar com atleta">
          <option value="">Sem comparação</option>
          {participants.filter((athlete) => athlete.id !== activeAthlete).map((athlete) => (
            <option key={athlete.id} value={athlete.id}>{athlete.name}</option>
          ))}
        </NativeSelect>
      </div>
      <div className="mb-4 flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2"><Switch checked={showHeat} onCheckedChange={setShowHeat} /> Mapa de calor</label>
        <label className="flex items-center gap-2"><Switch checked={showTrajectory} onCheckedChange={setShowTrajectory} /> Trajetória</label>
      </div>
      {!primary ? (
        <EmptyState icon={Radar} title="Sem mapa para este recorte" description="Partidas agendadas ou em andamento ainda não têm movimentação demonstrativa." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1.4fr_0.7fr]">
          <FutvoleiCourt
            primary={primary}
            secondary={secondary}
            showHeat={showHeat}
            showTrajectory={showTrajectory}
            primaryName={participants.find((athlete) => athlete.id === activeAthlete)?.name ?? "Atleta"}
            secondaryName={participants.find((athlete) => athlete.id === compareId)?.name}
          />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <StatCard label="Distância" value={`${primary.distanceM} m`} hint="Estimativa demonstrativa" icon={Route} />
            <StatCard label="Sprints" value={primary.sprints} hint="Acelerações curtas" icon={Activity} />
            <StatCard label="Velocidade média" value={`${primary.avgSpeedKmh} km/h`} hint="Deslocamento no set" icon={Timer} />
            <SurfaceCard>
              <h2 className="font-semibold">Zonas</h2>
              <p className="mt-2 text-sm">Zona ofensiva {primary.zoneAttackPct}%</p>
              <p className="text-sm text-muted">Zona defensiva {100 - primary.zoneAttackPct}%</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/10">
                <div className="h-full bg-primary" style={{ width: `${primary.zoneAttackPct}%` }} />
              </div>
            </SurfaceCard>
          </div>
        </div>
      )}
    </div>
  );
}
