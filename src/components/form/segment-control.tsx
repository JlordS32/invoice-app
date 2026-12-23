import { cn } from "@/lib/utils";

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentControlProps<T extends string> {
  label: string;
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
}

export function SegmentControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-full gap-0.5 rounded-lg border border-border bg-muted p-0.5"
    >
      {options.map((option) => {
        const isActive = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.id)}
            className={cn(
              "flex h-[26px] flex-1 cursor-pointer items-center justify-center rounded-md px-1.5 text-xs font-medium transition-colors pointer-coarse:min-h-11",
              isActive
                ? "bg-card text-foreground shadow-card-sm dark:bg-surface-hover"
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
