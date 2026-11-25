"use client";

import {
  COURT_FRAME,
  courtPointFromEvent,
  linePercent,
  lineSide,
  mapX,
  mapY,
  type CourtLine,
  type CourtSide,
} from "@/components/court/court-geometry";
import type { BallDrop } from "@/services/ball-drops";
import type { MovementMap } from "@/types/domain";
import { useId } from "react";

export interface CourtPosition {
  id: string;
  x: number;
  y: number;
}

const DROP_COLOR: Record<BallDrop["kind"], string> = {
  ace: "#FF6A00",
  attack: "#FF3D32",
  serve: "#7DD3FC",
  defense: "#86EFAC",
  error: "#F5C451",
};

interface FutvoleiCourtProps {
  primary?: MovementMap;
  secondary?: MovementMap;
  showHeat?: boolean;
  showTrajectory?: boolean;
  showLines?: boolean;
  showDrops?: boolean;
  drops?: BallDrop[];
  focusAthleteId?: string;
  selectedDropId?: string;
  onSelectDrop?: (id: string) => void;
  attackSide?: CourtSide;
  activeLine?: CourtLine;
  onSelectLine?: (line: CourtLine) => void;
  positions?: CourtPosition[];
  placePositions?: boolean;
  onPlacePosition?: (point: { x: number; y: number }) => void;
  primaryName?: string;
  secondaryName?: string;
}

export function FutvoleiCourt({
  primary,
  secondary,
  showHeat = true,
  showTrajectory = true,
  showLines = true,
  showDrops = false,
  drops = [],
  focusAthleteId,
  selectedDropId,
  onSelectDrop,
  attackSide = "A",
  activeLine = "attack",
  onSelectLine,
  positions = [],
  placePositions = false,
  onPlacePosition,
  primaryName = "Atleta",
  secondaryName,
}: FutvoleiCourtProps) {
  const rawId = useId().replace(/:/g, "");
  const sand = `sand-${rawId}`;
  const heat = `heat-${rawId}`;
  const blur = `blur-${rawId}`;
  const attackLine = linePercent(lineSide("attack", attackSide));
  const defenseLine = linePercent(lineSide("defense", attackSide));

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-[#10140f]">
      <svg
        viewBox={`0 0 ${COURT_FRAME.viewWidth} ${COURT_FRAME.viewHeight}`}
        className={`h-auto w-full ${placePositions ? "cursor-crosshair" : ""}`}
        role="img"
        aria-label="Quadra de futevôlei com linhas de 3 metros"
        onClick={(event) => {
          if (!placePositions || !onPlacePosition) return;
          const point = courtPointFromEvent(event.currentTarget, event.clientX, event.clientY);
          if (point) onPlacePosition(point);
        }}
      >
        <defs>
          <radialGradient id={heat} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF3D32" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#FF6A00" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF6A00" stopOpacity="0" />
          </radialGradient>
          <filter id={blur}>
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <linearGradient id={sand} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C6A36A" />
            <stop offset="100%" stopColor="#A98452" />
          </linearGradient>
        </defs>
        <rect x={COURT_FRAME.x} y={COURT_FRAME.y} width={COURT_FRAME.width} height={COURT_FRAME.height} rx="6" fill={`url(#${sand})`} />
        {showLines ? (
          <g pointerEvents="none">
            <rect
              x={Math.min(mapX(attackLine), mapX(50))}
              y={COURT_FRAME.y}
              width={Math.abs(mapX(50) - mapX(attackLine))}
              height={COURT_FRAME.height}
              fill="#FF6A00"
              opacity={activeLine === "attack" ? 0.22 : 0.1}
            />
            <rect
              x={Math.min(mapX(defenseLine), mapX(50))}
              y={COURT_FRAME.y}
              width={Math.abs(mapX(50) - mapX(defenseLine))}
              height={COURT_FRAME.height}
              fill="#38BDF8"
              opacity={activeLine === "defense" ? 0.22 : 0.1}
            />
          </g>
        ) : null}
        <rect x={COURT_FRAME.x} y={COURT_FRAME.y} width={COURT_FRAME.width} height={COURT_FRAME.height} rx="6" fill="none" stroke="#F5F5F5" strokeWidth="2" pointerEvents="none" />
        <line x1="180" y1={COURT_FRAME.y} x2="180" y2={COURT_FRAME.y + COURT_FRAME.height} stroke="#F8F4EC" strokeWidth="3" pointerEvents="none" />
        <line x1="176" y1={COURT_FRAME.y} x2="184" y2={COURT_FRAME.y} stroke="#D7D2C8" strokeWidth="4" pointerEvents="none" />
        <line x1="176" y1={COURT_FRAME.y + COURT_FRAME.height} x2="184" y2={COURT_FRAME.y + COURT_FRAME.height} stroke="#D7D2C8" strokeWidth="4" pointerEvents="none" />
        {showLines ? (
          <g pointerEvents="none">
            <CourtMark line={attackLine} label="ataque" color="#FF6A00" active={activeLine === "attack"} toward={lineSide("attack", attackSide)} />
            <CourtMark line={defenseLine} label="defesa" color="#7DD3FC" active={activeLine === "defense"} toward={lineSide("defense", attackSide)} />
          </g>
        ) : null}
        {showLines && onSelectLine ? (
          <>
            <line
              x1={mapX(attackLine)}
              y1={COURT_FRAME.y}
              x2={mapX(attackLine)}
              y2={COURT_FRAME.y + COURT_FRAME.height}
              stroke="transparent"
              strokeWidth="16"
              className="cursor-pointer"
              onClick={(event) => {
                event.stopPropagation();
                onSelectLine("attack");
              }}
            >
              <title>Linha de 3 do ataque</title>
            </line>
            <line
              x1={mapX(defenseLine)}
              y1={COURT_FRAME.y}
              x2={mapX(defenseLine)}
              y2={COURT_FRAME.y + COURT_FRAME.height}
              stroke="transparent"
              strokeWidth="16"
              className="cursor-pointer"
              onClick={(event) => {
                event.stopPropagation();
                onSelectLine("defense");
              }}
            >
              <title>Linha de 3 da defesa</title>
            </line>
          </>
        ) : null}
        <text x="40" y="22" fill="#9298A5" fontSize="10" pointerEvents="none">Fundo A</text>
        <text x="286" y="22" fill="#9298A5" fontSize="10" pointerEvents="none">Fundo B</text>
        <text x="168" y="210" fill="#F5F5F5" fontSize="11" pointerEvents="none">Rede</text>
        {showHeat && primary
          ? primary.heat.map((point, index) => (
              <circle
                key={`h-${index}`}
                cx={mapX(point.x)}
                cy={mapY(point.y)}
                r={10 + point.value * 8}
                fill={`url(#${heat})`}
                filter={`url(#${blur})`}
                pointerEvents="none"
              />
            ))
          : null}
        {showTrajectory && primary ? (
          <polyline
            fill="none"
            stroke="#FF6A00"
            strokeWidth="2.4"
            pointerEvents="none"
            points={primary.trajectory.map((point) => `${mapX(point.x)},${mapY(point.y)}`).join(" ")}
          />
        ) : null}
        {showTrajectory && secondary ? (
          <polyline
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="2.2"
            strokeDasharray="5 4"
            pointerEvents="none"
            points={secondary.trajectory.map((point) => `${mapX(point.x)},${mapY(point.y)}`).join(" ")}
          />
        ) : null}
        {showDrops
          ? drops.map((drop) => {
              const own = !focusAthleteId || drop.athleteId === focusAthleteId;
              const selected = drop.id === selectedDropId;
              return (
                <g
                  key={drop.id}
                  opacity={own ? 1 : 0.35}
                  className="cursor-pointer"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectDrop?.(drop.id);
                  }}
                >
                  <circle
                    cx={mapX(drop.x)}
                    cy={mapY(drop.y)}
                    r={selected ? 8 : 5.5}
                    fill={drop.kind === "defense" ? "none" : DROP_COLOR[drop.kind]}
                    stroke={DROP_COLOR[drop.kind]}
                    strokeWidth={drop.kind === "defense" || selected ? 2 : 0}
                  />
                  <title>{drop.label}</title>
                </g>
              );
            })
          : null}
        {positions.map((position, index) => (
          <g key={position.id} pointerEvents="none">
            <circle cx={mapX(position.x)} cy={mapY(position.y)} r="8" fill="#11140f" stroke="#F5F5F5" strokeWidth="1.6" />
            <text x={mapX(position.x)} y={mapY(position.y) + 3} textAnchor="middle" fill="#F5F5F5" fontSize="9">
              {index + 1}
            </text>
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 px-4 py-3 text-xs text-muted">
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
        {showLines ? (
          <>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-0.5 bg-[#FF6A00]" />
              3 m ataque
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-0.5 bg-sky-300" />
              3 m defesa
            </span>
          </>
        ) : null}
        {showDrops ? (
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#FF3D32]" />
            Quedas
          </span>
        ) : null}
        <span>18 m × 9 m · vista superior</span>
      </div>
    </div>
  );
}

function CourtMark({
  line,
  label,
  color,
  active,
  toward,
}: {
  line: number;
  label: string;
  color: string;
  active: boolean;
  toward: CourtSide;
}) {
  const x = mapX(line);
  const anchor = toward === "A" ? x + 8 : x - 8;
  return (
    <g>
      <line
        x1={x}
        y1={COURT_FRAME.y}
        x2={x}
        y2={COURT_FRAME.y + COURT_FRAME.height}
        stroke={color}
        strokeWidth={active ? 3.4 : 2}
        strokeDasharray={active ? undefined : "7 5"}
      />
      <text x={anchor} y={COURT_FRAME.y + 16} fill={color} fontSize="10" textAnchor={toward === "A" ? "start" : "end"}>
        {label}
      </text>
    </g>
  );
}
