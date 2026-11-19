import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";
import type { StatusTone } from "@/constants/status";

const tones: Record<StatusTone, string> = {
  neutral: "border-border bg-foreground/5 text-muted",
  primary: "border-primary/30 bg-primary/10 text-primary",
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function Badge({
  className,
  tone = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: StatusTone }) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium", tones[tone], className)}
      {...props}
    />
  );
}
