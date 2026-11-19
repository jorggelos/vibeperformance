import { AthleteEditor } from "@/features/athletes/athlete-editor";
import { createSeed } from "@/mocks/seed";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Editar atleta" };

export function generateStaticParams() {
  return createSeed().athletes.map((athlete) => ({ id: athlete.id }));
}

export default function Page() {
  return <AthleteEditor />;
}
