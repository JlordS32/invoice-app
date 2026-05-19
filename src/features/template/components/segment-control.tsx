import { cn } from "@/lib/utils";
import type { SegmentOption } from "../types/template";

interface SegmentControlProps<T extends string> {
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
}

export function SegmentControl<T extends string>({
  value,
  options,
  onChange,
}: SegmentControlProps<T>) {
  return (
    <div
      role="tablist"
      className="flex w-full gap-0.5 rounded-lg border border-border bg-muted p-0.5"
    >
      {options.map((option) => {
        const isActive = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.id)}
            className={cn(
              "flex h-[26px] flex-1 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-medium transition-colors",
              isActive
                ? "bg-card text-foreground shadow-card-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
