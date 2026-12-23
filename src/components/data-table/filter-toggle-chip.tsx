import { cn } from "@/lib/utils";

interface FilterToggleChipProps {
  label: string;
  active: boolean;
  onToggle: () => void;
  dotClass?: string;
}

export function FilterToggleChip({ label, active, onToggle, dotClass }: FilterToggleChipProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={cn(
        "inline-flex h-8 cursor-pointer pointer-coarse:min-h-11 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium capitalize transition-colors",
        active
          ? "border-primary/30 bg-primary/10 text-primary"
          : "border-border bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {dotClass && <span className={cn("size-1.5 rounded-full", dotClass)} aria-hidden />}
      {label}
    </button>
  );
}
