import { AthleteShell, ShellFallback } from "@/components/layout/app-shell";
import { Suspense, type ReactNode } from "react";

export const instant = false;

export default function AthleteLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AthleteShell>{children}</AthleteShell>
    </Suspense>
  );
}
