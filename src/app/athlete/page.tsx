import { AthleteHome } from "@/features/athlete-portal/athlete-screens";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Meu desempenho" };

export default function Page() {
  return <AthleteHome />;
}
