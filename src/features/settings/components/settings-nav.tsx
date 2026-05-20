import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SECTION_TABS, type SectionId } from "../constants/settings";

interface SettingsNavProps {
  active: SectionId;
  onChange: (id: SectionId) => void;
}

export function SettingsNav({ active, onChange }: SettingsNavProps) {
  return (
    <nav className="flex flex-col gap-1 self-start">
      {SECTION_TABS.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:bg-muted/60",
            )}
          >
            <span>{tab.label}</span>
            <ChevronRight
              className={cn(
                "size-3.5",
                isActive ? "opacity-90" : "opacity-50",
              )}
            />
          </button>
        );
      })}
    </nav>
  );
}
