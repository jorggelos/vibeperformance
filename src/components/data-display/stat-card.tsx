import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
}) {
  return (
    <article className="vp-card rounded-2xl border border-border bg-surface p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase">{label}</p>
        <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </article>
  );
}

export function SurfaceCard({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("vp-card rounded-2xl border border-border bg-surface p-4 md:p-5", className)}>{children}</section>;
}
