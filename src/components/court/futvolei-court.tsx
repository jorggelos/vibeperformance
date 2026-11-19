import type { MovementMap } from "@/types/domain";

function mapX(value: number) {
  return 24 + (value / 100) * 312;
}

function mapY(value: number) {
  return 28 + (value / 100) * 156;
}

interface FutvoleiCourtProps {
  primary?: MovementMap;
  secondary?: MovementMap;
  showHeat?: boolean;
  showTrajectory?: boolean;
  primaryName?: string;
  secondaryName?: string;
}

export function FutvoleiCourt({
  primary,
  secondary,
  showHeat = true,
  showTrajectory = true,
  primaryName = "Atleta",
  secondaryName,
}: FutvoleiCourtProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-[#10140f]">
      <svg viewBox="0 0 360 230" className="h-auto w-full" role="img" aria-label="Quadra de futevôlei">
        <defs>
          <radialGradient id="heat-orange" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF3D32" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#FF6A00" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF6A00" stopOpacity="0" />
          </radialGradient>
          <filter id="heat-blur">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C6A36A" />
            <stop offset="100%" stopColor="#A98452" />
          </linearGradient>
        </defs>
        <rect x="24" y="28" width="312" height="156" rx="6" fill="url(#sand)" />
        <rect x="24" y="28" width="312" height="156" rx="6" fill="none" stroke="#F5F5F5" strokeWidth="2" />
        <line x1="180" y1="28" x2="180" y2="184" stroke="#F8F4EC" strokeWidth="3" />
        <line x1="176" y1="28" x2="184" y2="28" stroke="#D7D2C8" strokeWidth="4" />
        <line x1="176" y1="184" x2="184" y2="184" stroke="#D7D2C8" strokeWidth="4" />
        <text x="40" y="22" fill="#9298A5" fontSize="10">
          Fundo A
        </text>
        <text x="286" y="22" fill="#9298A5" fontSize="10">
          Fundo B
        </text>
        <text x="168" y="210" fill="#F5F5F5" fontSize="11">
          Rede
        </text>
        {showHeat && primary
          ? primary.heat.map((point, index) => (
              <circle
                key={`h-${index}`}
                cx={mapX(point.x)}
                cy={mapY(point.y)}
                r={10 + point.value * 8}
                fill="url(#heat-orange)"
                filter="url(#heat-blur)"
              />
            ))
          : null}
        {showTrajectory && primary ? (
          <polyline
            fill="none"
            stroke="#FF6A00"
            strokeWidth="2.4"
            points={primary.trajectory.map((point) => `${mapX(point.x)},${mapY(point.y)}`).join(" ")}
          />
        ) : null}
        {showTrajectory && secondary ? (
          <polyline
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="2.2"
            strokeDasharray="5 4"
            points={secondary.trajectory.map((point) => `${mapX(point.x)},${mapY(point.y)}`).join(" ")}
          />
        ) : null}
      </svg>
      <div className="flex flex-wrap gap-4 border-t border-white/10 px-4 py-3 text-xs text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-5 bg-primary" />
          {primaryName}
        </span>
        {secondaryName ? (
          <span className="inline-flex items-center gap-2">
            <span className="h-0.5 w-5 border-t-2 border-dashed border-sky-300" />
            {secondaryName}
          </span>
        ) : null}
        <span>18 m × 9 m · vista superior</span>
      </div>
    </div>
  );
}
