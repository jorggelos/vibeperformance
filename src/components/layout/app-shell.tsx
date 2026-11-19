"use client";

import { BrandLockup } from "@/components/brand/logo";
import { AthleteAvatar } from "@/components/data-display/athlete-avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { athleteNav, coachMoreNav, coachMobileNav, coachNav, isNavActive, type NavItem } from "@/constants/navigation";
import { SIDEBAR_STORAGE_KEY } from "@/constants/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useApp } from "@/providers/app-provider";
import { LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, useState, type ReactNode } from "react";

function NavLinks({
  items,
  collapsed = false,
  onNavigate,
}: {
  items: NavItem[];
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="Principal">
      {items.map((item) => {
        const active = isNavActive(pathname, item);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            title={collapsed ? item.label : undefined}
            onClick={onNavigate}
            className={cn(
              "flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-muted transition hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:outline-none",
              active && "bg-primary/12 text-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            <Icon className={cn("size-4 shrink-0", active && "text-primary")} />
            {collapsed ? <span className="sr-only">{item.label}</span> : <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function UserMenu({ name, role, compact = false }: { name: string; role: string; compact?: boolean }) {
  const { logout } = useApp();
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn("flex items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:outline-none", compact ? "w-auto" : "w-full")}>
        <AthleteAvatar name={name} className="size-9" />
        {compact ? (
          <span className="sr-only">{name}</span>
        ) : (
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{name}</span>
            <span className="block truncate text-xs text-muted">{role}</span>
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem
          onSelect={() => {
            logout();
            router.push("/login");
          }}
        >
          <LogOut className="size-4" />
          Sair
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>Ambiente demonstrativo</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ThemeToggle() {
  const { data, updatePreferences } = useApp();
  const light = data.preferences.theme === "light";
  return (
    <button
      type="button"
      aria-pressed={light}
      aria-label={light ? "Usar tema escuro" : "Usar tema claro"}
      onClick={() => updatePreferences({ theme: light ? "dark" : "light" })}
      className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:outline-none"
    >
      {light ? <Moon className="size-4" /> : <Sun className="size-4" />}
    </button>
  );
}

function DemoSwitch() {
  const pathname = usePathname();
  const router = useRouter();
  const { enterDemo, user } = useApp();
  const athleteMode = pathname === "/athlete" || pathname.startsWith("/athlete/");

  useEffect(() => {
    const expected = athleteMode ? "athlete" : "coach";
    if (user?.role !== expected) enterDemo(expected);
  }, [athleteMode, enterDemo, user?.role]);

  const open = (role: "coach" | "athlete") => {
    enterDemo(role);
    router.push(role === "coach" ? "/dashboard" : "/athlete");
  };

  return (
    <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-3 py-2">
      <p className="text-xs text-muted">Ambiente demonstrativo com dados fictícios</p>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-border p-1" role="group" aria-label="Trocar ambiente">
        <button
          type="button"
          aria-pressed={!athleteMode}
          onClick={() => open("coach")}
          className={cn("h-8 rounded-lg px-3 text-xs", athleteMode ? "text-muted" : "bg-primary/15 text-foreground")}
        >
          Treinador
        </button>
        <button
          type="button"
          aria-pressed={athleteMode}
          onClick={() => open("athlete")}
          className={cn("h-8 rounded-lg px-3 text-xs", athleteMode ? "bg-primary/15 text-foreground" : "text-muted")}
        >
          Atleta
        </button>
        </div>
      </div>
    </div>
  );
}

function subscribeSidebar(callback: () => void) {
  window.addEventListener("vp-sidebar", callback);
  return () => window.removeEventListener("vp-sidebar", callback);
}

function readCollapsed() {
  return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
}

export function CoachShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, data } = useApp();
  const collapsed = useSyncExternalStore(subscribeSidebar, readCollapsed, () => false);
  const [moreOpen, setMoreOpen] = useState(false);
  const accountName = user?.name ?? data.coach.name;
  const toggle = () => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? "0" : "1");
    window.dispatchEvent(new Event("vp-sidebar"));
  };

  return (
    <div className="min-h-dvh bg-background" data-density={data.preferences.density}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2"
      >
        Ir para o conteúdo
      </a>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-surface px-3 py-4 md:flex",
          collapsed ? "w-[76px]" : "w-[248px]",
        )}
      >
        <div className={cn("mb-6 flex items-center", collapsed ? "justify-center" : "justify-between px-1")}>
          <Link href="/dashboard" aria-label="Vibe Performance">
            <BrandLockup compact={collapsed} />
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavLinks items={coachNav} collapsed={collapsed} />
        </div>
        <div className="mt-3 space-y-2">
          <Button variant="ghost" size="icon" className="w-full" onClick={toggle} aria-pressed={collapsed} aria-label={collapsed ? "Expandir menu" : "Recolher menu"}>
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            {collapsed ? null : <span className="sr-only">Recolher</span>}
          </Button>
          {collapsed ? null : <UserMenu name={accountName} role={data.coach.roleTitle} />}
        </div>
      </aside>
      <div className={cn("md:pl-[248px]", collapsed && "md:pl-[76px]")}>
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur md:hidden">
          <Link href="/dashboard" aria-label="Vibe Performance">
            <BrandLockup compact markClassName="size-8" />
          </Link>
          <UserMenu compact name={accountName} role={data.coach.roleTitle} />
        </header>
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-56 bg-[radial-gradient(ellipse_at_top,rgba(255,106,0,0.14),transparent_62%)]" />
        <main id="conteudo" className="w-full px-4 py-5 pb-28 md:px-8 md:py-8 md:pb-8">
          <DemoSwitch />
          {children}
        </main>
      </div>
      <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur md:hidden" aria-label="Módulos">
        <div className="grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
          {coachMobileNav.map((item) => {
            const active = isNavActive(pathname, item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[11px]", active ? "text-primary" : "text-muted")}
              >
                <Icon className="size-4" />
                {item.shortLabel}
              </Link>
            );
          })}
          <button
            type="button"
            className="flex h-16 flex-col items-center justify-center gap-1 text-[11px] text-muted"
            onClick={() => setMoreOpen(true)}
          >
            <Menu className="size-4" />
            Mais
          </button>
        </div>
      </nav>
      <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Módulos</DialogTitle>
          </DialogHeader>
          <NavLinks items={coachMoreNav} onNavigate={() => setMoreOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AthleteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, data } = useApp();
  const athlete = data.athletes.find((item) => item.id === (user?.athleteId ?? "ath_rafael"));

  return (
    <div className="min-h-dvh bg-background" data-density={data.preferences.density}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2"
      >
        Ir para o conteúdo
      </a>
      <header className="no-print sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="flex h-16 w-full items-center justify-between px-4 md:px-8">
          <Link href="/athlete" aria-label="Vibe Performance" className="md:hidden">
            <BrandLockup compact />
          </Link>
          <Link href="/athlete" aria-label="Vibe Performance" className="hidden md:block">
            <BrandLockup />
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {athleteNav.map((item) => {
              const active = isNavActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm text-muted transition hover:text-foreground",
                    active && "bg-primary/12 text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <UserMenu compact name={athlete?.name ?? user?.name ?? "Atleta"} role="Atleta" />
        </div>
      </header>
      <main id="conteudo" className="w-full px-4 py-5 pb-28 md:px-8 md:py-8 md:pb-10">
        <DemoSwitch />
        {children}
      </main>
      <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur md:hidden" aria-label="Principal">
        <div className="grid grid-cols-4 pb-[env(safe-area-inset-bottom)]">
          {athleteNav.map((item) => {
            const active = isNavActive(pathname, item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[11px]", active ? "text-primary" : "text-muted")}
              >
                <Icon className="size-4" />
                {item.shortLabel}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function ShellFallback() {
  return (
    <div className="min-h-dvh bg-background p-6">
      <div className="w-full space-y-4">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}
