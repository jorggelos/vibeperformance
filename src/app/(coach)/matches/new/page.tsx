import { MatchWizard } from "@/features/matches/match-screens";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nova partida" };

export default function Page() {
  return <MatchWizard />;
}
