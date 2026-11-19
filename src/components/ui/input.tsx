"use client";

import { DateField, TimeField } from "@/components/ui/date-time-field";
import { fieldClass } from "@/components/ui/field-styles";
import { cn } from "@/lib/utils";
import type { ComponentProps, TextareaHTMLAttributes } from "react";

export { NativeSelect } from "@/components/ui/select-field";

export function Input({ className, type, ref, ...props }: ComponentProps<"input">) {
  if (type === "date") return <DateField ref={ref} className={className} {...props} />;
  if (type === "time") return <TimeField ref={ref} className={className} {...props} />;
  return <input ref={ref} type={type} className={cn(fieldClass, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldClass, "min-h-28 py-3", className)} {...props} />;
}
