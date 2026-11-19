import { CoachDashboard } from "@/features/dashboard/coach-dashboard";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Performance Dashboard" };

export default function Page() {
  return <CoachDashboard />;
}
