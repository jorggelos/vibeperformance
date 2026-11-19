"use client";

import { EvolutionView } from "@/features/athlete-evolution/evolution-view";
import { useApp } from "@/providers/app-provider";
import { Suspense } from "react";

export function AthleteEvolutionGate() {
  const { user } = useApp();
  return (
    <Suspense>
      <EvolutionView lockedAthleteId={user?.athleteId ?? "ath_rafael"} />
    </Suspense>
  );
}
