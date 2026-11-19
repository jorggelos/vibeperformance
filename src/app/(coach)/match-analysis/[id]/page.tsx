import { AnalysisView } from "@/features/match-analysis/analysis-screens";
import { createSeed } from "@/mocks/seed";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Análise" };

export function generateStaticParams() {
  return createSeed().matches.map((match) => ({ id: match.id }));
}

export default function Page() {
  return <AnalysisView />;
}
