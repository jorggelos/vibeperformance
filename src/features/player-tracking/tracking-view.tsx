"use client";

import { FutvoleiCourt, type CourtPosition } from "@/components/court/futvolei-court";
import { formatCourtPoint, LINE_NOTE, zoneName, type CourtLine, type CourtSide } from "@/components/court/court-geometry";
import { EmptyState } from "@/components/data-display/empty-state";
import { StatCard, SurfaceCard } from "@/components/data-display/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { EVENT_LABEL } from "@/constants/status";
import { formatDate } from "@/lib/format";
import { useApp } from "@/providers/app-provider";
import { ballDropsForMatch } from "@/services/ball-drops";
import { athleteById } from "@/services/metrics";
import { Activity, Radar, Route, Timer } from "lucide-react";
import { useMemo, useState } from "react";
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
  const [showLines, setShowLines] = useState(true);
  const [showDrops, setShowDrops] = useState(true);
  const [attackSide, setAttackSide] = useState<CourtSide>("A");
  const [activeLine, setActiveLine] = useState<CourtLine>("attack");
  const [placePositions, setPlacePositions] = useState(false);
  const [positions, setPositions] = useState<CourtPosition[]>([]);
  const [selectedDropId, setSelectedDropId] = useState("");

  const activeAthlete = participants.some((athlete) => athlete.id === athleteId) ? athleteId : participants[0]?.id ?? "";
  const primary = data.movement.find((item) => item.matchId === matchId && item.athleteId === activeAthlete);
  const secondary = data.movement.find((item) => item.matchId === matchId && item.athleteId === compareId && compareId !== activeAthlete);
  const drops = useMemo(
    () => (match ? ballDropsForMatch(match, data.events) : []),
    [data.events, match],
  );
  const selectedDrop = drops.find((drop) => drop.id === selectedDropId);
  const landings = drops.filter((drop) => drop.kind !== "defense");
  const inside = landings.filter((drop) => drop.inThreeMeter).length;
  const deep = landings.filter((drop) => !drop.inThreeMeter && drop.x >= 0 && drop.x <= 100 && drop.y >= 0 && drop.y <= 100).length;
  const outside = landings.length - inside - deep;

  function changeMatch(next: string) {
    setMatchId(next);
    setPositions([]);
    setSelectedDropId("");
    setPlacePositions(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Movimentação"
        title="Player Tracking"
        description="Mapa da quadra com as linhas de 3 metros, posições de treino e quedas de bola demonstrativas."
      />
      <div className="mb-4 grid gap-2 md:grid-cols-3">
        <NativeSelect value={matchId} onChange={(event) => changeMatch(event.target.value)} aria-label="Filtrar por partida">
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
        <label className="flex items-center gap-2"><Switch checked={showLines} onCheckedChange={setShowLines} /> Linhas de 3 m</label>
        <label className="flex items-center gap-2"><Switch checked={showDrops} onCheckedChange={setShowDrops} /> Quedas de bola</label>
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
            showLines={showLines}
            showDrops={showDrops}
            drops={drops}
            focusAthleteId={activeAthlete}
            selectedDropId={selectedDropId}
            onSelectDrop={setSelectedDropId}
            attackSide={attackSide}
            activeLine={activeLine}
            onSelectLine={setActiveLine}
            positions={positions}
            placePositions={placePositions}
            onPlacePosition={(point) => {
              setPositions((current) => [...current, { id: crypto.randomUUID(), ...point }]);
            }}
            primaryName={participants.find((athlete) => athlete.id === activeAthlete)?.name ?? "Atleta"}
            secondaryName={participants.find((athlete) => athlete.id === compareId)?.name}
          />
          <div className="grid content-start gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <StatCard label="Distância" value={`${primary.distanceM} m`} hint="Estimativa demonstrativa" icon={Route} />
            <StatCard label="Sprints" value={primary.sprints} hint="Acelerações curtas" icon={Activity} />
            <StatCard label="Velocidade média" value={`${primary.avgSpeedKmh} km/h`} hint="Deslocamento no set" icon={Timer} />
            <SurfaceCard>
              <h2 className="font-semibold">Zonas</h2>
              <p className="mt-2 text-sm">À frente da linha de 3 m · {primary.zoneAttackPct}%</p>
              <p className="text-sm text-muted">Fundo de quadra · {100 - primary.zoneAttackPct}%</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/10">
                <div className="h-full bg-primary" style={{ width: `${primary.zoneAttackPct}%` }} />
              </div>
              {showDrops ? (
                <p className="mt-3 text-sm text-muted">
                  Quedas: {inside} na faixa dos 3 m · {deep} no fundo · {outside} para fora
                </p>
              ) : null}
            </SurfaceCard>
            <SurfaceCard className="sm:col-span-2 xl:col-span-1">
              <h2 className="font-semibold">Treino tático</h2>
              <p className="mt-1 text-sm text-muted">{LINE_NOTE[activeLine]}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant={activeLine === "attack" ? "default" : "outline"} aria-pressed={activeLine === "attack"} onClick={() => setActiveLine("attack")}>
                  Linha de 3 do ataque
                </Button>
                <Button size="sm" variant={activeLine === "defense" ? "default" : "outline"} aria-pressed={activeLine === "defense"} onClick={() => setActiveLine("defense")}>
                  Linha de 3 da defesa
                </Button>
                <Button size="sm" variant="outline" onClick={() => setAttackSide((side) => (side === "A" ? "B" : "A"))}>
                  {attackSide === "A" ? "Lado A ataca" : "Lado B ataca"}
                </Button>
                <Button size="sm" variant={placePositions ? "default" : "secondary"} aria-pressed={placePositions} onClick={() => setPlacePositions((value) => !value)}>
                  {placePositions ? "Clique na quadra" : "Marcar posição"}
                </Button>
              </div>
              {positions.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {positions.map((position, index) => (
                    <li key={position.id} className="flex items-start justify-between gap-3 text-sm">
                      <span>
                        <span className="font-medium">{index + 1}. {zoneName(position.x, attackSide)}</span>
                        <span className="mt-0.5 block text-xs text-muted">{formatCourtPoint(position.x, position.y)}</span>
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setPositions((current) => current.filter((item) => item.id !== position.id))}
                      >
                        Tirar
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted">Nenhuma posição marcada. Use o botão e clique dentro da quadra.</p>
              )}
            </SurfaceCard>
            {showDrops ? (
              <SurfaceCard className="sm:col-span-2 xl:col-span-1">
                <h2 className="font-semibold">Quedas de bola</h2>
                <p className="mt-1 text-sm text-muted">Leitura inicial a partir dos eventos da partida. Nenhuma câmera calculou o ponto de queda.</p>
                <ul className="mt-3 max-h-72 space-y-2 overflow-auto">
                  {drops.map((drop) => (
                    <li key={drop.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedDropId(drop.id)}
                        className={`w-full rounded-xl border px-3 py-2 text-left text-sm ${drop.id === selectedDropId ? "border-primary bg-primary/10" : "border-border"}`}
                      >
                        <span className="font-medium">{EVENT_LABEL[drop.kind]}</span>
                        <span className="text-muted"> · {athleteById(data, drop.athleteId)?.name}</span>
                        <span className="mt-0.5 block text-xs text-muted">{drop.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {selectedDrop ? (
                  <p className="mt-3 text-xs text-muted">{formatCourtPoint(selectedDrop.x, selectedDrop.y)}</p>
                ) : null}
              </SurfaceCard>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
