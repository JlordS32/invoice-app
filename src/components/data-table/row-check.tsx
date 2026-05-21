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
      className={cn(
        "inline-flex size-4 cursor-pointer items-center justify-center rounded-[4px] border transition-colors",
        checked || indeterminate
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card hover:border-foreground/40",
      )}
    >
      {indeterminate ? (
        <span className="block h-[2px] w-2 rounded-sm bg-current" />
      ) : checked ? (
        <Check className="size-3" strokeWidth={3} />
      ) : null}
    </button>
  );
}
