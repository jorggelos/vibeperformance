import { CoachShell, ShellFallback } from "@/components/layout/app-shell";
import { Suspense, type ReactNode } from "react";

export const instant = false;

export default function CoachLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <CoachShell>{children}</CoachShell>
    </Suspense>
  );
}
