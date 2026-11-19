"use client";

import { formatMonth } from "@/lib/format";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  background: "var(--surface-elevated)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--foreground)",
  fontSize: 12,
};

const axisTick = { fill: "var(--chart-axis)", fontSize: 12 };

interface MonthPoint {
  month: string;
  performance: number;
  offense?: number;
  defense?: number;
}

export function PerformanceLineChart({ data }: { data: MonthPoint[] }) {
  const points = data.map((item) => ({ ...item, label: formatMonth(item.month) }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="label" stroke="var(--chart-axis)" tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis stroke="var(--chart-axis)" tick={axisTick} axisLine={false} tickLine={false} domain={[50, 100]} />
          <Tooltip contentStyle={tooltipStyle} />
          <Line type="monotone" dataKey="performance" name="Performance" stroke="#FF6A00" strokeWidth={2.4} dot={false} />
          {points.some((item) => item.offense !== undefined) ? (
            <Line type="monotone" dataKey="offense" name="Ataque" stroke="#FF3D32" strokeWidth={1.6} dot={false} />
          ) : null}
          {points.some((item) => item.defense !== undefined) ? (
            <Line type="monotone" dataKey="defense" name="Defesa" stroke="var(--chart-compare)" strokeWidth={1.6} dot={false} strokeDasharray="4 4" />
          ) : null}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MatchesBarChart({ data }: { data: { month: string; total: number }[] }) {
  const points = data.map((item) => ({ ...item, label: formatMonth(item.month) }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="label" stroke="var(--chart-axis)" tick={axisTick} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} stroke="var(--chart-axis)" tick={axisTick} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="total" name="Partidas" fill="#FF6A00" radius={[8, 8, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DistributionDonut({ data }: { data: { name: string; value: number; color: string }[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const safeTotal = total || 1;
  return (
    <div className="@container">
      <div className="flex flex-col gap-5 @min-[40rem]:flex-row @min-[40rem]:items-center">
        <div className="relative mx-auto h-44 w-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="66%"
                outerRadius="96%"
                paddingAngle={3}
                cornerRadius={5}
                stroke="none"
              >
                {data.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="text-center">
              <p className="text-2xl leading-none font-semibold tabular-nums">{total}</p>
              <p className="mt-1 text-[11px] text-muted">partidas</p>
            </div>
          </div>
        </div>
        <ul className="min-w-0 flex-1 space-y-3">
          {data.map((item) => (
            <li key={item.name}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2 text-muted">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: item.color }} />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="font-medium tabular-nums">{item.value}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/10">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.max(8, (item.value / safeTotal) * 100)}%`, background: item.color }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ComparisonBars({ data }: { data: { name: string; offense: number; defense: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="name" stroke="var(--chart-axis)" tick={axisTick} interval={0} axisLine={false} tickLine={false} />
          <YAxis stroke="var(--chart-axis)" tick={axisTick} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="offense" name="Ataque" fill="#FF6A00" radius={[6, 6, 0, 0]} maxBarSize={18} />
          <Bar dataKey="defense" name="Defesa" fill="var(--chart-compare)" radius={[6, 6, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
