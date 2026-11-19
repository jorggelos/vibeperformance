import { ReportsView } from "@/features/reports/reports-view";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Relatórios" };

export default function Page() {
  return <ReportsView />;
}
