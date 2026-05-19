import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SettingsFieldProps {
  label: string;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
  className?: string;
}

export function SettingsField({ label, hint, wide, children, className }: SettingsFieldProps) {
  return (
    <label className={cn("flex flex-col gap-1.5", wide && "sm:col-span-2", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
          {label}
        </span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

export function FieldGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", className)}>{children}</div>
  );
}
