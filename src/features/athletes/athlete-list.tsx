"use client";

import { AthleteAvatar } from "@/components/data-display/athlete-avatar";
import { DataTable } from "@/components/data-display/data-table";
import { EmptyState } from "@/components/data-display/empty-state";
import { AthleteStatusBadge } from "@/components/data-display/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { PLAY_STYLE_LABEL } from "@/constants/status";
import { formatDate } from "@/lib/format";
import { aggregateStats, matchesOfAthlete, statsOfAthlete } from "@/services/metrics";
import { useApp } from "@/providers/app-provider";
import type { Athlete, AthleteStatus, PlayStyle } from "@/types/domain";
import type { LegacyColumnDef } from "@tanstack/react-table/legacy";
import { Search, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

interface AthleteRow extends Athlete {
  performance: number;
  matchCount: number;
}

export function AthleteList() {
  const { data } = useApp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | AthleteStatus>("all");
  const [style, setStyle] = useState<"all" | PlayStyle>("all");

  const rows = useMemo<AthleteRow[]>(() => {
    return data.athletes
      .filter((athlete) => {
        const text = `${athlete.name} ${athlete.email}`.toLowerCase();
        const matchesQuery = text.includes(query.trim().toLowerCase());
        const matchesStatus = status === "all" || athlete.status === status;
        const matchesStyle = style === "all" || athlete.playStyle === style;
        return matchesQuery && matchesStatus && matchesStyle;
      })
      .map((athlete) => ({
        ...athlete,
        performance: aggregateStats(statsOfAthlete(data, athlete.id)).performance,
        matchCount: matchesOfAthlete(data, athlete.id).length,
      }));
  }, [data, query, status, style]);

  const columns: LegacyColumnDef<AthleteRow>[] = [
    {
      accessorKey: "name",
      header: "Atleta",
      cell: ({ row }) => (
        <Link href={`/athletes/${row.original.id}`} className="flex items-center gap-3">
          <AthleteAvatar name={row.original.name} />
          <span>
            <span className="block font-medium">{row.original.name}</span>
            <span className="block text-xs text-muted">{row.original.email}</span>
          </span>
        </Link>
      ),
    },
    {
      accessorKey: "playStyle",
      header: "Estilo",
      cell: ({ row }) => PLAY_STYLE_LABEL[row.original.playStyle],
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <AthleteStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "matchCount",
      header: "Partidas",
      cell: ({ row }) => row.original.matchCount,
    },
    {
      accessorKey: "performance",
      header: "Índice",
      cell: ({ row }) => (row.original.performance ? row.original.performance : "—"),
    },
    {
      accessorKey: "createdAt",
      header: "Cadastro",
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Elenco"
        title="Atletas"
        description="Cadastre, filtre e acompanhe quem está ativo na arena."
        actions={
          <Button asChild>
            <Link href="/athletes/new">
              <UserPlus className="size-4" />
              Novo atleta
            </Link>
          </Button>
        }
      />
      <div className="mb-4 grid gap-2 md:grid-cols-[1fr_180px_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nome ou e-mail" aria-label="Buscar atletas" />
        </div>
        <NativeSelect value={status} onChange={(event) => setStatus(event.target.value as "all" | AthleteStatus)} aria-label="Filtrar por status">
          <option value="all">Todos os status</option>
          <option value="active">Ativos</option>
          <option value="inactive">Inativos</option>
        </NativeSelect>
        <NativeSelect value={style} onChange={(event) => setStyle(event.target.value as "all" | PlayStyle)} aria-label="Filtrar por estilo">
          <option value="all">Todos os estilos</option>
          <option value="ataque">Ataque</option>
          <option value="defesa">Defesa</option>
          <option value="universal">Universal</option>
        </NativeSelect>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={Users} title="Nenhum atleta encontrado" description="Ajuste a busca ou cadastre um novo atleta no elenco." />
      ) : (
        <>
          <div className="hidden md:block">
            <DataTable columns={columns} data={rows} caption="Lista de atletas" />
          </div>
          <div className="grid gap-3 md:hidden">
            {rows.map((athlete) => (
              <Link key={athlete.id} href={`/athletes/${athlete.id}`} className="rounded-2xl border border-border bg-surface p-4">
                <span className="flex items-center gap-3">
                  <AthleteAvatar name={athlete.name} />
                  <span className="min-w-0">
                    <span className="block font-medium">{athlete.name}</span>
                    <span className="block truncate text-xs text-muted">{athlete.email}</span>
                  </span>
                </span>
                <span className="mt-3 flex items-center justify-between text-sm">
                  <AthleteStatusBadge status={athlete.status} />
                  <span className="text-muted">{PLAY_STYLE_LABEL[athlete.playStyle]} · {athlete.performance || "sem índice"}</span>
                </span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
