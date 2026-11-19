import { EvolutionView } from "@/features/athlete-evolution/evolution-view";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Athlete Evolution" };

export default function Page() {
  return (
    <Suspense>
      <EvolutionView />
    </Suspense>
  );
}
