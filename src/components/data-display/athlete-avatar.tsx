import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AthleteAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary/90 to-secondary text-xs font-semibold text-white",
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
