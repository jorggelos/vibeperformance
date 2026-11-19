import { AthleteDetail } from "@/features/athletes/athlete-detail";
import { createSeed } from "@/mocks/seed";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Atleta" };

export function generateStaticParams() {
  return createSeed().athletes.map((athlete) => ({ id: athlete.id }));
}

export default function Page() {
  return <AthleteDetail />;
}
