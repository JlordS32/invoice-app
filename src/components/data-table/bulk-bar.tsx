import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface BulkBarAction {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  variant?: "default" | "destructive";
}

interface BulkBarProps {
  count: number;
  itemLabel: string;
  onClear: () => void;
  actions: BulkBarAction[];
}

const pluralise = (word: string, count: number) =>
  count === 1 ? word : `${word}s`;

export function BulkBar({ count, itemLabel, onClear, actions }: BulkBarProps) {
  if (count === 0) return null;

  return (
    <div
      role="region"
      data-floating-bar
      aria-label={`${count} ${pluralise(itemLabel, count)} selected`}
      className="fixed bottom-6 left-1/2 z-[60] w-max flex -translate-x-1/2 items-center max-w-[calc(100vw-1rem)] gap-1.5 rounded-full bg-foreground px-3 py-2 sm:gap-2 text-background shadow-lg animate-in slide-in-from-bottom-4 duration-200"
    >
      <div className="flex items-baseline gap-2 pr-1 pl-2">
        <span className="font-mono text-sm font-semibold tabular-nums tracking-wide">
          {count}
        </span>
        <span className="text-xs whitespace-nowrap text-background/75">
          {pluralise(itemLabel, count)} selected
        </span>
      </div>
      <span className="self-stretch w-px bg-background/15" aria-hidden />
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={onClear}
        className="h-8 rounded-full text-background hover:bg-background/10 hover:text-background"
      >
        Clear
      </Button>
      {actions.map((action) => (
        <BulkBarActionButton key={action.label} action={action} />
      ))}
    </div>
  );
}

function BulkBarActionButton({ action }: { action: BulkBarAction }) {
  const Icon = action.icon;
  const isDestructive = action.variant === "destructive";

  return (
    <Button
      type="button"
      size="sm"
      onClick={action.onClick}
      className={cn(
        "h-8 rounded-full",
        isDestructive
          ? "bg-danger-solid text-white hover:bg-danger-solid/90"
          : "bg-background/10 text-background hover:bg-background/15",
      )}
    >
      {Icon ? <Icon className="size-3.5" /> : null}
      <span>{action.label}</span>
    </Button>
  );
}
