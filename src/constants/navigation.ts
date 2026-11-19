import {
  Activity,
  CalendarDays,
  Clapperboard,
  FileBarChart,
  LayoutDashboard,
  Radar,
  Settings,
  Swords,
  TrendingUp,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const coachNav: NavItem[] = [
  {
    href: "/dashboard",
    label: "Performance Dashboard",
    shortLabel: "Início",
    icon: LayoutDashboard,
    exact: true,
  },
  { href: "/athletes", label: "Atletas", shortLabel: "Atletas", icon: Users },
  { href: "/matches", label: "Partidas", shortLabel: "Partidas", icon: Swords },
  {
    href: "/match-analysis",
    label: "Análise de partidas",
    shortLabel: "Análise",
    icon: Clapperboard,
  },
  {
    href: "/player-tracking",
    label: "Player Tracking",
    shortLabel: "Tracking",
    icon: Radar,
  },
  {
    href: "/athlete-evolution",
    label: "Athlete Evolution",
    shortLabel: "Evolução",
    icon: TrendingUp,
  },
  { href: "/reports", label: "Relatórios", shortLabel: "Relatórios", icon: FileBarChart },
  { href: "/settings", label: "Configurações", shortLabel: "Ajustes", icon: Settings },
];

export const coachMobileNav = coachNav.slice(0, 4);
export const coachMoreNav = coachNav.slice(4);

export const athleteNav: NavItem[] = [
  {
    href: "/athlete",
    label: "Meu desempenho",
    shortLabel: "Desempenho",
    icon: Activity,
    exact: true,
  },
  {
    href: "/athlete/matches",
    label: "Minhas partidas",
    shortLabel: "Partidas",
    icon: CalendarDays,
  },
  {
    href: "/athlete/evolution",
    label: "Minha evolução",
    shortLabel: "Evolução",
    icon: TrendingUp,
  },
  {
    href: "/athlete/profile",
    label: "Meu perfil",
    shortLabel: "Perfil",
    icon: UserRound,
  },
];

export function isNavActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
