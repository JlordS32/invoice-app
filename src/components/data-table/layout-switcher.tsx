import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LayoutOption<T extends string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface LayoutSwitcherProps<T extends string> {
  value: T;
  onChange: (next: T) => void;
  options: LayoutOption<T>[];
  ariaLabel?: string;
}

export function LayoutSwitcher<T extends string>({
  value,
  onChange,
  options,
  ariaLabel = "Layout",
}: LayoutSwitcherProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-card p-[3px]"
    >
      {options.map((o) => {
        const on = value === o.id;
        const Icon = o.icon;
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.id)}
            title={o.label}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors",
              on
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-3.5" aria-hidden />
            <span className="hidden sm:inline">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
