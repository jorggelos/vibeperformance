import { AthleteMatchDetail } from "@/features/athlete-portal/athlete-screens";
import { createSeed } from "@/mocks/seed";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Partida" };

export function generateStaticParams() {
  return createSeed().matches.map((match) => ({ id: match.id }));
}

export default function Page() {
  return <AthleteMatchDetail />;
}
