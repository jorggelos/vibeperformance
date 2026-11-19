"use client";

import { fieldClass } from "@/components/ui/field-styles";
import { useAnchoredMenu } from "@/components/ui/anchored-menu";
import { cn } from "@/lib/utils";
import { Check, ChevronDown } from "lucide-react";
import { Children, isValidElement, useRef, useState, type ChangeEvent, type FocusEventHandler, type ReactNode, type Ref, type SelectHTMLAttributes } from "react";
import { createPortal } from "react-dom";

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

function nodeText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children);
  return "";
}

function readOptions(children: ReactNode): SelectOption[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return [];
    if (child.type === "option") {
      const props = child.props as { value?: string | number; disabled?: boolean; children?: ReactNode };
      return [{ value: String(props.value ?? nodeText(props.children)), label: nodeText(props.children), disabled: props.disabled }];
    }
    if (child.type === "optgroup") {
      return readOptions((child.props as { children?: ReactNode }).children);
    }
    return [];
  });
}

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

type NativeSelectProps = SelectHTMLAttributes<HTMLSelectElement> & { ref?: Ref<HTMLSelectElement> };

export function NativeSelect({ className, children, value, defaultValue, onChange, onBlur, id, disabled, name, ref, "aria-label": ariaLabel, ...rest }: NativeSelectProps) {
  const options = readOptions(children);
  const controlled = value !== undefined;
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const current = controlled ? String(value) : inner || options[0]?.value || "";
  const selected = options.find((option) => option.value === current);
  const menu = useAnchoredMenu();
  const selectRef = useRef<HTMLSelectElement>(null);

  const choose = (next: string) => {
    const element = selectRef.current;
    if (!element) return;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
    setter?.call(element, next);
    if (!controlled) setInner(next);
    onChange?.({ target: element, currentTarget: element } as ChangeEvent<HTMLSelectElement>);
    menu.setOpen(false);
  };

  const list = menu.open && menu.box
    ? createPortal(
        <div
          ref={menu.menuRef}
          role="listbox"
          aria-label={ariaLabel}
          style={{ left: menu.box.left, width: menu.box.width, top: menu.box.top, bottom: menu.box.bottom }}
          className="fixed z-50 max-h-64 overflow-y-auto rounded-xl border border-border bg-surface-elevated p-1"
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.map((option) => {
            const active = option.value === current;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={active}
                disabled={option.disabled}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm text-foreground hover:bg-foreground/5 disabled:opacity-50",
                  active && "bg-primary/15",
                )}
                onClick={() => choose(option.value)}
              >
                <span>{option.label}</span>
                {active ? <Check className="size-4 shrink-0 text-primary" /> : null}
              </button>
            );
          })}
        </div>,
        document.body,
      )
    : null;

  return (
    <div className={cn("relative", className)}>
      <select
        {...rest}
        ref={(node) => {
          selectRef.current = node;
          assignRef(ref, node);
          if (node && !controlled && node.value && node.value !== inner) setInner(node.value);
        }}
        name={name}
        value={current}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        disabled={disabled}
        onChange={() => undefined}
      >
        {children}
      </select>
      <button
        ref={menu.anchorRef}
        type="button"
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={menu.open}
        onBlur={onBlur as unknown as FocusEventHandler<HTMLButtonElement>}
        onClick={menu.toggle}
        className={cn(fieldClass, "h-11 items-center justify-between gap-2 text-left")}
      >
        <span className="truncate">{selected?.label ?? "Selecionar"}</span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted transition", menu.open && "rotate-180")} />
      </button>
      {list}
    </div>
  );
}
