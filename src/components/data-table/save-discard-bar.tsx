import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SaveDiscardBarProps {
  visible: boolean;
  changeCount: number;
  onSave: () => void;
  onDiscard: () => void;
  saving?: boolean;
}

const pluralise = (count: number) => (count === 1 ? "change" : "changes");

export function SaveDiscardBar({
  visible,
  changeCount,
  onSave,
  onDiscard,
  saving = false,
}: SaveDiscardBarProps) {
  if (!visible) return null;

  return (
    <div
      role="region"
      data-floating-bar
      aria-label={`${changeCount} ${pluralise(changeCount)} unsaved`}
      className="fixed bottom-6 left-1/2 z-[60] w-max max-w-[calc(100vw-1rem)] flex -translate-x-1/2 items-center gap-2 rounded-full bg-foreground px-3 py-2 text-background shadow-lg animate-in slide-in-from-bottom-4 duration-200"
    >
      <div className="flex items-baseline gap-2 pr-1 pl-2">
        <span className="font-mono text-sm font-semibold tabular-nums tracking-wide">
          {changeCount}
        </span>
        <span className="text-xs whitespace-nowrap text-background/75">
          {pluralise(changeCount)} unsaved
        </span>
      </div>
      <span className="self-stretch w-px bg-background/15" aria-hidden />
      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={onDiscard}
        disabled={saving}
        className="h-8 rounded-full text-background hover:bg-background/10 hover:text-background"
      >
        Discard
      </Button>
      <Button
        type="button"
        size="sm"
        onClick={onSave}
        disabled={saving}
        className="h-8 rounded-full bg-background text-foreground hover:bg-background/90"
      >
        <Check className="size-3.5" />
        <span>{saving ? "Saving..." : "Save changes"}</span>
      </Button>
    </div>
  );
}
