import { AthleteProfile } from "@/features/athlete-portal/athlete-screens";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Meu perfil" };

export default function Page() {
  return <AthleteProfile />;
}
