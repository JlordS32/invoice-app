import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { SETTINGS_TABS, TAB_PARAM, type SettingsTabId } from "../constants/tabs";

export function SettingsNav({ active }: { active: SettingsTabId }) {
  return (
    <nav
      aria-label="Settings sections"
      className="flex flex-wrap gap-1 self-start lg:sticky lg:top-6 lg:flex-col"
    >
      {SETTINGS_TABS.map((tab) => {
        const isActive = active === tab.id;
        return (
          <Link
            key={tab.id}
            to={{ search: `?${TAB_PARAM}=${tab.id}` }}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors pointer-coarse:min-h-11",
              isActive ? "bg-primary text-white" : "text-foreground hover:bg-surface-hover",
            )}
          >
            {tab.label}
            <ChevronRight
              aria-hidden
              className={cn("hidden size-3.5 lg:block", !isActive && "text-muted-foreground")}
            />
          </Link>
        );
      })}
    </nav>
  );
}
