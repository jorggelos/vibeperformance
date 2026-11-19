"use client";

import { EmptyState } from "@/components/data-display/empty-state";
import { Button } from "@/components/ui/button";
import { AthleteForm } from "@/features/athletes/athlete-form";
import { useApp } from "@/providers/app-provider";
import { UserRound } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export function AthleteEditor() {
  const params = useParams<{ id: string }>();
  const { data } = useApp();
  const athlete = data.athletes.find((item) => item.id === params.id);

  if (!athlete) {
    return (
      <EmptyState
        icon={UserRound}
        title="Atleta não encontrado"
        description="Não há um cadastro com esse identificador."
        action={
          <Button asChild>
            <Link href="/athletes">Voltar aos atletas</Link>
          </Button>
        }
      />
    );
  }

  return <AthleteForm athlete={athlete} />;
}
