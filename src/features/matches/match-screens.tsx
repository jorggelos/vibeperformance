"use client";

import { EmptyState } from "@/components/data-display/empty-state";
import { DataTable } from "@/components/data-display/data-table";
import { MatchStatusBadge } from "@/components/data-display/status-badge";
import { SurfaceCard } from "@/components/data-display/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/forms/field";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { ANALYSIS_STATE_LABEL, MATCH_STATE_LABEL } from "@/constants/status";
import { formatDateTime } from "@/lib/format";
import { athleteById, cameraById, courtById, pairNames, scoreLabel } from "@/services/metrics";
import { useApp } from "@/providers/app-provider";
import type { Match } from "@/types/domain";
import type { LegacyColumnDef } from "@tanstack/react-table/legacy";
import { Plus, Swords } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

export function MatchList() {
  const { data } = useApp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [court, setCourt] = useState("all");

  const rows = useMemo(() => {
    return data.matches
      .filter((match) => {
        const text = match.name.toLowerCase().includes(query.trim().toLowerCase());
        const display = match.matchStatus === "finished" ? match.analysisStatus : match.matchStatus;
        const matchesStatus = status === "all" || display === status;
        const matchesCourt = court === "all" || match.courtId === court;
        return text && matchesStatus && matchesCourt;
      })
      .sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));
  }, [court, data.matches, query, status]);

  const columns: LegacyColumnDef<Match>[] = [
    {
      accessorKey: "name",
      header: "Partida",
      cell: ({ row }) => (
        <Link href={`/matches/${row.original.id}`} className="font-medium hover:text-primary">
          {row.original.name}
        </Link>
      ),
    },
    {
      accessorKey: "scheduledAt",
      header: "Quando",
      cell: ({ row }) => formatDateTime(row.original.scheduledAt),
    },
    {
      id: "court",
      header: "Quadra",
      cell: ({ row }) => courtById(data, row.original.courtId)?.name ?? "—",
    },
    {
      id: "pairs",
      header: "Duplas",
      cell: ({ row }) => `${pairNames(data, row.original, "A")} x ${pairNames(data, row.original, "B")}`,
    },
    {
      id: "score",
      header: "Placar",
      cell: ({ row }) => scoreLabel(row.original),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => <MatchStatusBadge match={row.original} />,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Agenda"
        title="Partidas"
        description="Organize jogos, duplas e o status da análise."
        actions={
          <Button asChild>
            <Link href="/matches/new">
              <Plus className="size-4" />
              Nova partida
            </Link>
          </Button>
        }
      />
      <div className="mb-4 grid gap-2 md:grid-cols-[1fr_220px_200px]">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar partida" aria-label="Buscar partida" />
        <NativeSelect value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filtrar por status">
          <option value="all">Todos os status</option>
          {Object.entries(MATCH_STATE_LABEL).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
          {Object.entries(ANALYSIS_STATE_LABEL).filter(([key]) => key !== "none").map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </NativeSelect>
        <NativeSelect value={court} onChange={(event) => setCourt(event.target.value)} aria-label="Filtrar por quadra">
          <option value="all">Todas as quadras</option>
          {data.courts.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </NativeSelect>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={Swords} title="Nenhuma partida" description="Mude os filtros ou cadastre um novo jogo." />
      ) : (
        <>
          <div className="hidden md:block">
            <DataTable columns={columns} data={rows} caption="Lista de partidas" />
          </div>
          <div className="grid gap-3 md:hidden">
            {rows.map((match) => (
              <Link key={match.id} href={`/matches/${match.id}`} className="rounded-2xl border border-border bg-surface p-4">
                <span className="flex items-start justify-between gap-3">
                  <span className="font-medium">{match.name}</span>
                  <MatchStatusBadge match={match} />
                </span>
                <span className="mt-2 block text-xs text-muted">{formatDateTime(match.scheduledAt)} · {courtById(data, match.courtId)?.name}</span>
                <span className="mt-1 block text-sm">{pairNames(data, match, "A")} x {pairNames(data, match, "B")}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const steps = ["Informações", "Quadra e câmera", "Atletas", "Duplas", "Revisão"];

export function MatchWizard() {
  const { data, createMatch } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    date: "2026-11-21",
    time: "19:00",
    courtId: data.courts[0]?.id ?? "",
    cameraId: data.cameras.find((camera) => camera.courtId === data.courts[0]?.id)?.id ?? "",
    athleteIds: [] as string[],
    pairA: ["", ""] as [string, string],
    notes: "",
  });

  const cameras = data.cameras.filter((camera) => camera.courtId === form.courtId);
  const selected = data.athletes.filter((athlete) => form.athleteIds.includes(athlete.id));
  const pairB = form.athleteIds.filter((id) => !form.pairA.includes(id));

  const update = (patch: Partial<typeof form>) => {
    setError("");
    setForm((current) => ({ ...current, ...patch }));
  };

  const next = () => {
    if (step === 0 && (form.name.trim().length < 3 || !form.date || !form.time)) {
      setError("Informe nome, data e horário.");
      return;
    }
    if (step === 1 && (!form.courtId || !form.cameraId)) {
      setError("Selecione a quadra e a câmera.");
      return;
    }
    if (step === 2 && form.athleteIds.length !== 4) {
      setError("O futevôlei desta versão usa quatro atletas, duas duplas.");
      return;
    }
    if (step === 3 && (new Set(form.pairA).size !== 2 || form.pairA.some((id) => !id))) {
      setError("Escolha dois atletas diferentes para a dupla A.");
      return;
    }
    setStep((current) => Math.min(4, current + 1));
  };

  const save = () => {
    const result = createMatch({
      name: form.name,
      date: form.date,
      time: form.time,
      courtId: form.courtId,
      cameraId: form.cameraId,
      athleteIds: form.athleteIds,
      pairA: form.pairA,
      pairB: [pairB[0] ?? "", pairB[1] ?? ""],
      notes: form.notes,
    });
    if (!result.ok || !result.data) {
      setError(result.message ?? "Não foi possível criar a partida.");
      return;
    }
    toast.success("Partida agendada");
    router.push(`/matches/${result.data.id}`);
  };

  return (
    <div>
      <PageHeader eyebrow="Agenda" title="Nova partida" description="Cinco etapas para escalar o jogo. A análise fica pendente até a integração do vídeo." />
      <ol className="mb-4 flex gap-2 overflow-x-auto text-xs">
        {steps.map((label, index) => (
          <li key={label} className={`rounded-full border px-3 py-1 ${index === step ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted"}`}>
            {index + 1}. {label}
          </li>
        ))}
      </ol>
      <SurfaceCard>
        {step === 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="md:col-span-2">
              <Field label="Nome" htmlFor="match-name">
                <Input id="match-name" value={form.name} onChange={(event) => update({ name: event.target.value })} />
              </Field>
            </div>
            <Field label="Data" htmlFor="match-date">
              <Input id="match-date" type="date" value={form.date} onChange={(event) => update({ date: event.target.value })} />
            </Field>
            <Field label="Horário" htmlFor="match-time">
              <Input id="match-time" type="time" value={form.time} onChange={(event) => update({ time: event.target.value })} />
            </Field>
            <div className="md:col-span-2 xl:col-span-4">
              <Field label="Observações" htmlFor="match-notes" hint="Opcional">
                <Textarea id="match-notes" value={form.notes} onChange={(event) => update({ notes: event.target.value })} />
              </Field>
            </div>
          </div>
        ) : null}
        {step === 1 ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Quadra" htmlFor="court">
              <NativeSelect
                id="court"
                value={form.courtId}
                onChange={(event) => {
                  const courtId = event.target.value;
                  const cameraId = data.cameras.find((camera) => camera.courtId === courtId)?.id ?? "";
                  update({ courtId, cameraId });
                }}
              >
                {data.courts.map((court) => (
                  <option key={court.id} value={court.id}>{court.name}</option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Câmera" htmlFor="camera">
              <NativeSelect id="camera" value={form.cameraId} onChange={(event) => update({ cameraId: event.target.value })}>
                {cameras.map((camera) => (
                  <option key={camera.id} value={camera.id}>{camera.name} · {camera.status === "online" ? "online" : camera.status}</option>
                ))}
              </NativeSelect>
            </Field>
          </div>
        ) : null}
        {step === 2 ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {data.athletes.map((athlete) => {
              const selectedAthlete = form.athleteIds.includes(athlete.id);
              const disabled = athlete.status !== "active" || (!selectedAthlete && form.athleteIds.length >= 4);
              return (
                <button
                  key={athlete.id}
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    update({
                      athleteIds: selectedAthlete ? form.athleteIds.filter((id) => id !== athlete.id) : [...form.athleteIds, athlete.id],
                      pairA: ["", ""],
                    })
                  }
                  className={`rounded-xl border px-3 py-3 text-left ${selectedAthlete ? "border-primary bg-primary/10" : "border-border"} disabled:opacity-40`}
                >
                  <span className="block text-sm font-medium">{athlete.name}</span>
                  <span className="block text-xs text-muted">{athlete.status === "active" ? "Disponível" : "Inativo"}</span>
                </button>
              );
            })}
          </div>
        ) : null}
        {step === 3 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1].map((slot) => (
              <Field key={slot} label={`Dupla A · atleta ${slot + 1}`} htmlFor={`pair-${slot}`}>
                <NativeSelect
                  id={`pair-${slot}`}
                  value={form.pairA[slot]}
                  onChange={(event) => {
                    const pairA: [string, string] = [...form.pairA];
                    pairA[slot] = event.target.value;
                    update({ pairA });
                  }}
                >
                  <option value="">Selecionar</option>
                  {selected.map((athlete) => (
                    <option key={athlete.id} value={athlete.id}>{athlete.name}</option>
                  ))}
                </NativeSelect>
              </Field>
            ))}
            <p className="text-sm text-muted md:col-span-2">
              Dupla B: {pairB.map((id) => athleteById(data, id)?.name ?? "—").join(" e ") || "escolha a dupla A para completar."}
            </p>
          </div>
        ) : null}
        {step === 4 ? (
          <dl className="grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
            <Info label="Partida" value={form.name} />
            <Info label="Quando" value={`${form.date} · ${form.time}`} />
            <Info label="Quadra" value={courtById(data, form.courtId)?.name ?? "—"} />
            <Info label="Câmera" value={cameraById(data, form.cameraId)?.name ?? "—"} />
            <Info label="Dupla A" value={form.pairA.map((id) => athleteById(data, id)?.name).join(" e ")} />
            <Info label="Dupla B" value={pairB.map((id) => athleteById(data, id)?.name).join(" e ")} />
          </dl>
        ) : null}
        {error ? <p className="mt-4 text-sm text-destructive" role="alert">{error}</p> : null}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>
            Voltar
          </Button>
          {step < 4 ? <Button onClick={next}>Continuar</Button> : <Button onClick={save}>Confirmar partida</Button>}
        </div>
      </SurfaceCard>
    </div>
  );
}

export function MatchDetail() {
  const params = useParams<{ id: string }>();
  const { data, setMatchPublished } = useApp();
  const match = data.matches.find((item) => item.id === params.id);
  if (!match) {
    return <EmptyState icon={Swords} title="Partida não encontrada" description="Ela pode ter sido removida dos dados demonstrativos." action={<Button asChild><Link href="/matches">Voltar</Link></Button>} />;
  }
  const court = courtById(data, match.courtId);
  const camera = cameraById(data, match.cameraId);

  return (
    <div>
      <PageHeader
        eyebrow="Partida"
        title={match.name}
        description={formatDateTime(match.scheduledAt)}
        actions={
          <>
            <Button asChild variant="secondary"><Link href={`/match-analysis/${match.id}`}>Abrir análise</Link></Button>
            <Button asChild variant="outline"><Link href={`/player-tracking?match=${match.id}`}>Ver tracking</Link></Button>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <MatchStatusBadge match={match} />
        <span className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted">{scoreLabel(match)}</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="mb-3 font-semibold">Informações</h2>
          <dl className="grid gap-3 text-sm">
            <Info label="Quadra" value={`${court?.name ?? "—"} · ${court?.location ?? ""}`} />
            <Info label="Câmera" value={`${camera?.name ?? "—"} · ${camera?.angle ?? ""}`} />
            <Info label="Observações" value={match.notes ?? "Sem observações"} />
          </dl>
        </SurfaceCard>
        <SurfaceCard>
          <h2 className="mb-3 font-semibold">Duplas</h2>
          {match.pairs.map((pair) => (
            <div key={pair.id} className="mb-3">
              <p className="text-xs text-muted">{pair.label}</p>
              <p className="text-sm">{pair.athleteIds.map((id) => athleteById(data, id)?.name).join(" e ")}</p>
            </div>
          ))}
          {match.sets.length > 0 ? (
            <p className="text-sm text-muted">Sets: {match.sets.map((set) => `${set.pairA}–${set.pairB}`).join(" · ")}</p>
          ) : null}
        </SurfaceCard>
      </div>
      <SurfaceCard className="mt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Disponível para os atletas</h2>
            <p className="text-sm text-muted">Somente partidas liberadas aparecem no ambiente do atleta.</p>
          </div>
          <Button
            variant={match.publishedToAthletes ? "outline" : "default"}
            onClick={() => {
              setMatchPublished(match.id, !match.publishedToAthletes);
              toast.success(match.publishedToAthletes ? "Partida recolhida dos atletas" : "Partida liberada para os atletas");
            }}
          >
            {match.publishedToAthletes ? "Recolher" : "Liberar"}
          </Button>
        </div>
      </SurfaceCard>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
