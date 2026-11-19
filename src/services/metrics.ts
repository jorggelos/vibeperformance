import type { AppData, Match, MatchAthleteStats, MonthlyPerformance } from "@/types/domain";

export interface AggregateStatsShape {
  matches: number;
  points: number;
  aces: number;
  attacks: number;
  attackPoints: number;
  defenses: number;
  successfulDefenses: number;
  errors: number;
  performance: number;
  offense: number;
  defense: number;
}

export function performanceIndex(input: {
  points: number;
  aces: number;
  attacks: number;
  attackPoints: number;
  defenses: number;
  successfulDefenses: number;
  errors: number;
}) {
  const offense = input.attacks === 0 ? 0 : input.attackPoints / input.attacks;
  const defense = input.defenses === 0 ? 0 : input.successfulDefenses / input.defenses;
  const raw =
    48 +
    offense * 32 +
    defense * 28 +
    Math.min(input.aces, 6) * 1.6 +
    Math.min(input.points, 24) * 0.35 -
    input.errors * 1.4;
  return Math.round(Math.min(99, Math.max(35, raw)));
}

export function athleteById(data: AppData, id: string) {
  return data.athletes.find((athlete) => athlete.id === id);
}

export function courtById(data: AppData, id: string) {
  return data.courts.find((court) => court.id === id);
}

export function cameraById(data: AppData, id: string) {
  return data.cameras.find((camera) => camera.id === id);
}

export function matchesOfAthlete(data: AppData, athleteId: string) {
  return data.matches
    .filter((match) => match.athleteIds.includes(athleteId))
    .sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));
}

export function visibleAthleteMatches(data: AppData, athleteId: string) {
  return matchesOfAthlete(data, athleteId).filter((match) => match.publishedToAthletes);
}

export function statsOfAthlete(data: AppData, athleteId: string) {
  return data.stats.filter((row) => row.athleteId === athleteId);
}

export function statsOfMatch(data: AppData, matchId: string) {
  return data.stats.filter((row) => row.matchId === matchId);
}

export function aggregateStats(rows: MatchAthleteStats[]): AggregateStatsShape {
  if (rows.length === 0) {
    return {
      matches: 0,
      points: 0,
      aces: 0,
      attacks: 0,
      attackPoints: 0,
      defenses: 0,
      successfulDefenses: 0,
      errors: 0,
      performance: 0,
      offense: 0,
      defense: 0,
    };
  }

  const sum = rows.reduce(
    (acc, row) => ({
      points: acc.points + row.points,
      aces: acc.aces + row.aces,
      attacks: acc.attacks + row.attacks,
      attackPoints: acc.attackPoints + row.attackPoints,
      defenses: acc.defenses + row.defenses,
      successfulDefenses: acc.successfulDefenses + row.successfulDefenses,
      errors: acc.errors + row.errors,
      performance: acc.performance + row.performance,
    }),
    {
      points: 0,
      aces: 0,
      attacks: 0,
      attackPoints: 0,
      defenses: 0,
      successfulDefenses: 0,
      errors: 0,
      performance: 0,
    },
  );

  return {
    matches: rows.length,
    ...sum,
    performance: Math.round(sum.performance / rows.length),
    offense: sum.attacks === 0 ? 0 : Math.round((sum.attackPoints / sum.attacks) * 100),
    defense: sum.defenses === 0 ? 0 : Math.round((sum.successfulDefenses / sum.defenses) * 100),
  };
}

export function matchWinner(match: Match): "A" | "B" | null {
  if (match.matchStatus === "scheduled" || match.sets.length === 0) return null;
  let pairA = 0;
  let pairB = 0;
  for (const set of match.sets) {
    if (set.pairA === set.pairB) continue;
    if (set.pairA > set.pairB) pairA += 1;
    else pairB += 1;
  }
  if (pairA === pairB) return null;
  return pairA > pairB ? "A" : "B";
}

export function scoreLabel(match: Match) {
  if (match.sets.length === 0) return "Sem placar";
  const sets = match.sets.filter((set) => set.pairA !== set.pairB);
  const pairA = sets.filter((set) => set.pairA > set.pairB).length;
  const pairB = sets.filter((set) => set.pairB > set.pairA).length;
  return `${pairA}–${pairB}`;
}

export function athleteRecord(data: AppData, athleteId: string) {
  let wins = 0;
  let losses = 0;
  for (const match of data.matches) {
    if (match.matchStatus !== "finished") continue;
    const winner = matchWinner(match);
    const pair = match.pairs.find((item) => item.athleteIds.includes(athleteId));
    if (!winner || !pair) continue;
    if (pair.side === winner) wins += 1;
    else losses += 1;
  }
  return { wins, losses };
}

export function pairNames(data: AppData, match: Match, side: "A" | "B") {
  const pair = match.pairs.find((item) => item.side === side);
  if (!pair) return "Dupla";
  return pair.athleteIds.map((id) => athleteById(data, id)?.name.split(" ")[0] ?? "Atleta").join(" / ");
}

export function squadMonthly(data: AppData) {
  const months = [...new Set(data.monthly.map((row) => row.month))].sort();
  return months.map((month) => {
    const rows = data.monthly.filter((row) => row.month === month);
    const average = (key: keyof Pick<MonthlyPerformance, "performance" | "offense" | "defense">) =>
      Math.round(rows.reduce((sum, row) => sum + row[key], 0) / rows.length);
    return {
      month,
      performance: average("performance"),
      offense: average("offense"),
      defense: average("defense"),
    };
  });
}

export function matchesByMonth(data: AppData) {
  const map = new Map<string, number>();
  for (const match of data.matches) {
    const key = match.scheduledAt.slice(0, 7);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, total]) => ({ month, total }));
}

export function analysisDistribution(data: AppData) {
  const groups = [
    { key: "analyzed", name: "Analisadas", color: "#22C55E" },
    { key: "in_analysis", name: "Em análise", color: "#FF6A00" },
    { key: "awaiting_processing", name: "Aguardando", color: "#F59E0B" },
    { key: "needs_review", name: "Revisão", color: "#EF4444" },
    { key: "none", name: "Sem análise", color: "#94A3B8" },
  ] as const;

  return groups
    .map((group) => ({
      ...group,
      value: data.matches.filter((match) => match.analysisStatus === group.key).length,
    }))
    .filter((group) => group.value > 0);
}

export function indicatorComparison(data: AppData) {
  return data.athletes
    .map((athlete) => {
      const aggregate = aggregateStats(statsOfAthlete(data, athlete.id));
      return {
        id: athlete.id,
        name: athlete.name.split(" ")[0] ?? athlete.name,
        offense: aggregate.offense,
        defense: aggregate.defense,
        matches: aggregate.matches,
      };
    })
    .filter((item) => item.matches > 0)
    .sort((a, b) => b.offense + b.defense - (a.offense + a.defense))
    .slice(0, 5);
}

export function featuredAthletes(data: AppData) {
  return data.athletes
    .filter((athlete) => athlete.status === "active")
    .map((athlete) => {
      const aggregate = aggregateStats(statsOfAthlete(data, athlete.id));
      return { athlete, aggregate };
    })
    .filter((item) => item.aggregate.matches > 0)
    .sort((a, b) => b.aggregate.performance - a.aggregate.performance)
    .slice(0, 3);
}

export function overallPerformance(data: AppData) {
  const rows = data.athletes
    .filter((athlete) => athlete.status === "active")
    .map((athlete) => aggregateStats(statsOfAthlete(data, athlete.id)))
    .filter((aggregate) => aggregate.matches > 0);
  if (rows.length === 0) return 0;
  return Math.round(rows.reduce((sum, row) => sum + row.performance, 0) / rows.length);
}

export interface ActivityItem {
  id: string;
  at: string;
  title: string;
  description: string;
  href: string;
  kind: "match" | "roster";
}

export function recentActivity(data: AppData): ActivityItem[] {
  const matchItems: ActivityItem[] = data.matches.map((match) => ({
    id: `match-${match.id}`,
    at: match.scheduledAt,
    title: match.name,
    description: `${courtById(data, match.courtId)?.name ?? "Quadra"} · ${pairNames(data, match, "A")} x ${pairNames(data, match, "B")}`,
    href: `/matches/${match.id}`,
    kind: "match",
  }));

  const rosterItems: ActivityItem[] = data.athletes.map((athlete) => ({
    id: `athlete-${athlete.id}`,
    at: athlete.createdAt,
    title: `${athlete.name} no elenco`,
    description: athlete.status === "active" ? "Cadastro ativo" : "Cadastro inativo",
    href: `/athletes/${athlete.id}`,
    kind: "roster",
  }));

  return [...matchItems, ...rosterItems].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
}

export function periodStart(period: "30d" | "90d" | "season", now = new Date()) {
  if (period === "season") return new Date("2026-06-01T00:00:00-03:00");
  const date = new Date(now);
  date.setDate(date.getDate() - (period === "30d" ? 30 : 90));
  return date;
}

export function matchesInPeriod(matches: Match[], from: Date) {
  return matches.filter((match) => new Date(match.scheduledAt) >= from);
}

export function monthlyInPeriod(rows: MonthlyPerformance[], from: Date) {
  const fromKey = `${from.getFullYear()}-${String(from.getMonth() + 1).padStart(2, "0")}`;
  return rows.filter((row) => row.month >= fromKey);
}

export function lowConfidenceEvents(data: AppData, matchId: string, threshold: number) {
  return data.events.filter(
    (event) => event.matchId === matchId && event.confidence < threshold && event.review !== "dismissed",
  );
}
