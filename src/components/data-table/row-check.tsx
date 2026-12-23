import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface RowCheckProps {
  checked: boolean;
  onToggle: () => void;
  ariaLabel?: string;
  indeterminate?: boolean;
}

export function RowCheck({
  checked,
  onToggle,
  ariaLabel = "Select row",
  indeterminate,
}: RowCheckProps) {
  const filled = checked || indeterminate;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className="group/check -m-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/60 pointer-coarse:-m-3.5 pointer-coarse:size-11"
    >
      <span
        className={cn(
          "inline-flex size-4 items-center justify-center rounded-[4px] border transition-colors",
          filled
            ? "border-primary bg-primary text-primary-foreground"
            : "border-ink-3 bg-card group-hover/check:border-foreground",
        )}
      >
        {indeterminate ? (
          <span className="block h-[2px] w-2 rounded-sm bg-current" />
        ) : checked ? (
          <Check className="size-3" strokeWidth={3} aria-hidden />
        ) : null}
      </span>
    </button>
  );
}
