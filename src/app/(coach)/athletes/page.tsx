import { AthleteList } from "@/features/athletes/athlete-list";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Atletas" };

export default function Page() {
  return <AthleteList />;
}
