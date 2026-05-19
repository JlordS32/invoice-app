import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SECTION_TABS, type SectionId } from "../constants/settings";

interface SettingsNavProps {
  active: SectionId;
  onChange: (id: SectionId) => void;
}

export function SettingsNav({ active, onChange }: SettingsNavProps) {
  return (
    <nav className="flex flex-col gap-1 self-start rounded-2xl border border-border bg-card p-2 shadow-card-sm">
      {SECTION_TABS.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:bg-muted",
            )}
          >
            <span className="font-medium">{tab.label}</span>
            <ChevronRight className="size-3.5 opacity-70" />
          </button>
        );
      })}
    </nav>
  );
}
