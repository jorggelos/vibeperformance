import { MatchList } from "@/features/matches/match-screens";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Partidas" };

export default function Page() {
  return <MatchList />;
}
