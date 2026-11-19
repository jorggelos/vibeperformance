import { AthleteEvolutionGate } from "@/features/athlete-portal/athlete-evolution-gate";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Minha evolução" };

export default function Page() {
  return <AthleteEvolutionGate />;
}
