import { AthleteMatches } from "@/features/athlete-portal/athlete-screens";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Minhas partidas" };

export default function Page() {
  return <AthleteMatches />;
}
