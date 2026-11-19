import { AnalysisList } from "@/features/match-analysis/analysis-screens";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Análise de partidas" };

export default function Page() {
  return <AnalysisList />;
}
