import { AthleteForm } from "@/features/athletes/athlete-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Novo atleta" };

export default function Page() {
  return <AthleteForm />;
}
