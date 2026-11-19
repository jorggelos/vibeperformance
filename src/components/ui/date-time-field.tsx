"use client";

import { useAnchoredMenu } from "@/components/ui/anchored-menu";
import { fieldClass } from "@/components/ui/field-styles";
import { cn } from "@/lib/utils";
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, parse, startOfMonth, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FocusEventHandler, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

function emit(input: HTMLInputElement, next: string, onChange?: InputHTMLAttributes<HTMLInputElement>["onChange"]) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, next);
  onChange?.({ target: input, currentTarget: input } as ChangeEvent<HTMLInputElement>);
}

function parseDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = parse(value, "yyyy-MM-dd", new Date());
  return Number.isNaN(date.getTime()) ? null : date;
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> };

function Menu({ menu, children }: { menu: ReturnType<typeof useAnchoredMenu>; children: ReactNode }) {
  if (!menu.open || !menu.box || typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={menu.menuRef}
      style={{ left: menu.box.left, width: Math.max(menu.box.width, 280), top: menu.box.top, bottom: menu.box.bottom }}
      className="fixed z-50 rounded-xl border border-border bg-surface-elevated p-3"
      onMouseDown={(event) => event.preventDefault()}
    >
      {children}
    </div>,
    document.body,
  );
}

export function DateField({ className, value, defaultValue, onChange, onBlur, id, disabled, name, ref }: FieldProps) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const current = controlled ? String(value) : inner;
  const selected = parseDay(current);
  const [cursor, setCursor] = useState(() => selected ?? new Date());
  const menu = useAnchoredMenu();
  const inputRef = useRef<HTMLInputElement>(null);
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 }),
  });

  const commit = (date: Date) => {
    const next = format(date, "yyyy-MM-dd");
    if (inputRef.current) emit(inputRef.current, next, onChange);
    if (!controlled) setInner(next);
    menu.setOpen(false);
  };

  return (
    <div className={className}>
      <input
        ref={(node) => {
          inputRef.current = node;
          assignRef(ref, node);
          if (node && !controlled && node.value && node.value !== inner) setInner(node.value);
        }}
        id={`${id ?? name ?? "date"}-value`}
        name={name}
        value={current}
        readOnly
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={() => undefined}
      />
      <button
        ref={menu.anchorRef}
        type="button"
        id={id}
        disabled={disabled}
        onBlur={onBlur as unknown as FocusEventHandler<HTMLButtonElement>}
        onClick={() => {
          setCursor(parseDay(current) ?? new Date());
          menu.toggle();
        }}
        className={cn(fieldClass, "h-11 items-center justify-between text-left", !selected && "text-muted")}
      >
        <span>{selected ? format(selected, "dd/MM/yyyy") : "Selecionar data"}</span>
        <CalendarDays className="size-4 text-muted" />
      </button>
      <Menu menu={menu}>
        <div className="mb-3 flex items-center justify-between">
          <button type="button" className="grid size-8 place-items-center rounded-lg hover:bg-foreground/5" aria-label="Mês anterior" onClick={() => setCursor((month) => addMonths(month, -1))}>
            <ChevronLeft className="size-4" />
          </button>
          <p className="text-sm font-medium capitalize">{format(cursor, "MMMM yyyy", { locale: ptBR })}</p>
          <button type="button" className="grid size-8 place-items-center rounded-lg hover:bg-foreground/5" aria-label="Próximo mês" onClick={() => setCursor((month) => addMonths(month, 1))}>
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted">
          {["S", "T", "Q", "Q", "S", "S", "D"].map((label, index) => (
            <span key={`${label}-${index}`}>{label}</span>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {days.map((day) => {
            const active = selected ? isSameDay(day, selected) : false;
            return (
              <button
                key={day.toISOString()}
                type="button"
                className={cn(
                  "grid h-8 place-items-center rounded-lg text-sm hover:bg-foreground/5",
                  !isSameMonth(day, cursor) && "text-muted",
                  active && "bg-primary text-white hover:bg-primary",
                )}
                onClick={() => commit(day)}
              >
                {format(day, "d")}
              </button>
            );
          })}
        </div>
      </Menu>
    </div>
  );
}

export function TimeField({ className, value, defaultValue, onChange, onBlur, id, disabled, name, ref }: FieldProps) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const current = controlled ? String(value) : inner;
  const [hour = "00", minute = "00"] = /^\d{2}:\d{2}/.test(current) ? current.split(":") : ["", ""];
  const menu = useAnchoredMenu();
  const inputRef = useRef<HTMLInputElement>(null);
  const hours = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, "0"));
  const minutes = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0"));

  useEffect(() => {
    if (!menu.open) return;
    menu.menuRef.current?.querySelectorAll<HTMLElement>("[data-selected='true']").forEach((node) => {
      const scroller = node.parentElement;
      if (!scroller) return;
      scroller.scrollTop = Math.max(0, node.offsetTop - scroller.clientHeight / 2);
    });
  }, [menu.open, menu.menuRef]);

  const commit = (nextHour: string, nextMinute: string) => {
    const next = `${nextHour || "00"}:${nextMinute || "00"}`;
    if (inputRef.current) emit(inputRef.current, next, onChange);
    if (!controlled) setInner(next);
  };

  return (
    <div className={className}>
      <input
        ref={(node) => {
          inputRef.current = node;
          assignRef(ref, node);
          if (node && !controlled && node.value && node.value !== inner) setInner(node.value);
        }}
        id={`${id ?? name ?? "time"}-value`}
        name={name}
        value={current}
        readOnly
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={() => undefined}
      />
      <button
        ref={menu.anchorRef}
        type="button"
        id={id}
        disabled={disabled}
        onBlur={onBlur as unknown as FocusEventHandler<HTMLButtonElement>}
        onClick={menu.toggle}
        className={cn(fieldClass, "h-11 items-center justify-between text-left", !hour && "text-muted")}
      >
        <span>{hour ? `${hour}:${minute}` : "Selecionar horário"}</span>
        <Clock3 className="size-4 text-muted" />
      </button>
      <Menu menu={menu}>
        <div className="grid grid-cols-2 gap-2">
          <Column title="Hora" values={hours} selected={hour} onSelect={(next) => commit(next, minute || "00")} />
          <Column title="Min" values={minutes} selected={minute} onSelect={(next) => commit(hour || "00", next)} />
        </div>
      </Menu>
    </div>
  );
}

function Column({ title, values, selected, onSelect }: { title: string; values: string[]; selected: string; onSelect: (value: string) => void }) {
  return (
    <div>
      <p className="mb-1 px-2 text-[11px] font-medium tracking-[0.14em] text-muted uppercase">{title}</p>
      <div className="max-h-52 overflow-y-auto">
        {values.map((item) => (
          <button
            key={item}
            type="button"
            data-selected={item === selected ? "true" : undefined}
            className={cn("block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-foreground/5", item === selected && "bg-primary/15 text-foreground")}
            onClick={() => onSelect(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
