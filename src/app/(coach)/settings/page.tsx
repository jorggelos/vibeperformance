import { SettingsView } from "@/features/settings/settings-view";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Configurações" };

export default function Page() {
  return <SettingsView />;
}
