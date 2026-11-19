import { cn } from "@/lib/utils";
import Image from "next/image";

interface BrandLockupProps {
  compact?: boolean;
  large?: boolean;
  className?: string;
  markClassName?: string;
}

export function BrandLockup({ compact = false, large = false, className, markClassName }: BrandLockupProps) {
  return (
    <div className={cn("flex items-center", large ? "gap-4" : "gap-2.5", className)}>
      <Image
        src="/brand/logo-mark.png"
        alt=""
        width={large ? 256 : 40}
        height={large ? 256 : 40}
        priority
        className={cn("object-contain", large ? "size-24" : "size-9", markClassName)}
      />
      {compact ? null : (
        <span className="leading-none">
          <span className={cn("block font-semibold tracking-tight text-foreground", large ? "text-5xl" : "text-[1.35rem]")}>vibe</span>
          <span className={cn("block font-semibold text-primary", large ? "mt-2 text-sm tracking-[0.28em]" : "mt-1 text-[0.62rem] tracking-[0.22em]")}>
            PERFORMANCE
          </span>
        </span>
      )}
    </div>
  );
}
