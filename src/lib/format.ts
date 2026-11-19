import { differenceInYears, format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export function formatDate(iso: string) {
  return format(parseISO(iso), "dd MMM yyyy", { locale: ptBR }).replace(".", "");
}

export function formatTime(iso: string) {
  return format(parseISO(iso), "HH:mm");
}

export function formatDateTime(iso: string) {
  return `${formatDate(iso)} · ${formatTime(iso)}`;
}

export function formatMonth(month: string) {
  const [year, monthIndex] = month.split("-");
  const date = new Date(Number(year), Number(monthIndex) - 1, 1);
  return format(date, "MMM", { locale: ptBR }).replace(".", "");
}

export function formatClock(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function ageFrom(birthDate?: string) {
  if (!birthDate) return null;
  return differenceInYears(new Date(), parseISO(birthDate));
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function firstName(name: string) {
  return name.split(" ")[0] ?? name;
}

export function greeting(name: string, date = new Date()) {
  const hour = date.getHours();
  const hello = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  return `${hello}, ${firstName(name)}`;
}
