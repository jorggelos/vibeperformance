"use client";

import { Button } from "@/components/ui/button";

export default function CoachError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h1 className="text-xl font-semibold">Não foi possível abrir esta tela</h1>
      <p className="mt-2 text-sm text-muted">O ambiente demonstrativo encontrou um erro de interface.</p>
      <Button className="mt-4" onClick={reset}>
        Tentar de novo
      </Button>
    </div>
  );
}
