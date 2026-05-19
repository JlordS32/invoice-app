import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SettingsFormFooterProps {
  onDiscard: () => void;
  status?: string;
}

export function SettingsFormFooter({ onDiscard, status }: SettingsFormFooterProps) {
  return (
    <>
      <span className="text-xs text-muted-foreground">
        {status ?? "Changes are saved automatically."}
      </span>
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" onClick={onDiscard}>
          Discard
        </Button>
        <Button size="sm">
          <Check className="size-3.5" />
          Save changes
        </Button>
      </div>
    </>
  );
}
