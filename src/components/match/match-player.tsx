"use client";

import { Button } from "@/components/ui/button";
import { EVENT_LABEL } from "@/constants/status";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MatchEvent } from "@/types/domain";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

export function MatchPlayer({
  title,
  duration,
  events,
  onSelectTime,
}: {
  title: string;
  duration: number;
  events: MatchEvent[];
  onSelectTime?: (time: number) => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setTime((current) => {
        if (current >= duration) {
          setPlaying(false);
          return duration;
        }
        return current + 1;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [duration, playing]);

  const active = [...events].reverse().find((event) => event.timeSec <= time && event.review !== "dismissed");
  const progress = duration === 0 ? 0 : (time / duration) * 100;

  const seek = (next: number) => {
    const value = Math.min(duration, Math.max(0, next));
    setTime(value);
    onSelectTime?.(value);
  };

  return (
    <div
      className="overflow-hidden rounded-2xl border border-border bg-[#0c0e12]"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === " ") {
          event.preventDefault();
          setPlaying((current) => !current);
        }
        if (event.key === "ArrowRight") seek(time + 10);
        if (event.key === "ArrowLeft") seek(time - 10);
      }}
    >
      <div className="relative aspect-video bg-[radial-gradient(circle_at_center,#3a2a1c_0%,#17120e_55%,#090a0d_100%)]">
        <div className="absolute inset-6 rounded-xl border border-white/20" />
        <div className="absolute top-6 bottom-6 left-1/2 w-px bg-white/70" />
        <div className="absolute inset-x-8 top-1/2 h-px bg-white/15" />
        <div
          className="absolute top-1/2 size-4 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_24px_rgba(255,106,0,0.8)]"
          style={{ left: `calc(12% + ${progress * 0.76}%)` }}
        />
        <div className="absolute top-4 left-4 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs text-white">
          Prévia demonstrativa
        </div>
        <div className="absolute right-4 bottom-4 left-4">
          <p className="text-sm font-medium text-white">{title}</p>
          <p className="mt-1 text-xs text-white/70">
            {active ? `${EVENT_LABEL[active.type]} · ${active.label}` : "Nenhum evento neste instante"}
          </p>
        </div>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-3">
          <Button size="icon" variant="secondary" aria-label={playing ? "Pausar" : "Reproduzir"} onClick={() => setPlaying((current) => !current)}>
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </Button>
          <span className="w-24 text-xs text-muted tabular-nums">
            {formatClock(time)} / {formatClock(duration)}
          </span>
          <label className="sr-only" htmlFor="match-timeline">
            Linha do tempo
          </label>
          <input
            id="match-timeline"
            className="h-2 flex-1 cursor-pointer accent-primary"
            type="range"
            min={0}
            max={duration}
            value={time}
            onChange={(event) => seek(Number(event.target.value))}
          />
        </div>
        <div className="relative h-8">
          {events
            .filter((event) => event.review !== "dismissed")
            .map((event) => (
              <button
                key={event.id}
                type="button"
                title={event.label}
                aria-label={event.label}
                className={cn(
                  "absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full",
                  event.confidence < 0.7 ? "bg-warning" : "bg-primary",
                )}
                style={{ left: `${(event.timeSec / duration) * 100}%` }}
                onClick={() => seek(event.timeSec)}
              />
            ))}
        </div>
        <p className="text-xs text-muted">
          O vídeo real da câmera entra neste player quando a API estiver conectada. A reprodução atual é uma linha do tempo demonstrativa.
        </p>
      </div>
    </div>
  );
}
