import { inThreeMeterStrip } from "@/components/court/court-geometry";
import type { EventType, Match, MatchEvent } from "@/types/domain";

export type BallDropKind = Exclude<EventType, "point">;

export interface BallDrop {
  id: string;
  eventId: string;
  athleteId: string;
  kind: BallDropKind;
  x: number;
  y: number;
  label: string;
  inThreeMeter: boolean;
}

function randomFrom(id: string) {
  let state = 2166136261;
  for (let index = 0; index < id.length; index += 1) {
    state ^= id.charCodeAt(index);
    state = Math.imul(state, 16777619);
  }
  return () => {
    state += 0x6d2b79f5;
    let next = state;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function onSide(side: "A" | "B", depth: number, lateral: number) {
  const x = side === "A" ? 50 - depth : 50 + depth;
  return { x, y: lateral };
}

export function ballDropsForMatch(match: Match, events: MatchEvent[]): BallDrop[] {
  const sideOf = new Map<string, "A" | "B">();
  for (const pair of match.pairs) {
    for (const athleteId of pair.athleteIds) sideOf.set(athleteId, pair.side);
  }

  return events.flatMap((event) => {
    if (event.matchId !== match.id || event.type === "point" || event.review === "dismissed") return [];
    const random = randomFrom(event.id);
    const own = sideOf.get(event.athleteId) ?? "A";
    const other: "A" | "B" = own === "A" ? "B" : "A";
    const lateral = 12 + random() * 76;
    const text = event.label.toLowerCase();
    let point = onSide(other, 18 + random() * 24, lateral);

    if (event.type === "ace") point = onSide(other, 3 + random() * 11, lateral);
    if (event.type === "attack") point = onSide(other, random() < 0.42 ? 3 + random() * 12 : 20 + random() * 24, lateral);
    if (event.type === "serve") point = onSide(other, 12 + random() * 30, lateral);
    if (event.type === "defense") point = onSide(own, 18 + random() * 24, lateral);
    if (event.type === "error") {
      if (text.includes("rede")) point = { x: 47 + random() * 6, y: lateral };
      else if (random() < 0.5) point = { x: other === "A" ? -3 : 103, y: lateral };
      else point = { x: onSide(other, 8 + random() * 36, 0).x, y: random() < 0.5 ? -4 : 104 };
    }

    return [
      {
        id: `drop_${event.id}`,
        eventId: event.id,
        athleteId: event.athleteId,
        kind: event.type,
        x: point.x,
        y: point.y,
        label: event.label,
        inThreeMeter: inThreeMeterStrip(point.x),
      },
    ];
  });
}
