import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocalStorage } from "@/lib/use-local-storage";
import { cn } from "@/lib/utils";
import { SidebarContent } from "./sidebar-content";

const COLLAPSED_KEY = "invoice-app:sidebar-collapsed";

export function Sidebar({ onSearch }: { onSearch: () => void }) {
  const [collapsed, setCollapsed] = useLocalStorage(COLLAPSED_KEY, false);
  const ToggleIcon = collapsed ? ChevronRight : ChevronLeft;

  return (
    <aside
      aria-label="Menu"
      data-sidebar={collapsed ? "collapsed" : "open"}
      className={cn(
        "no-print sticky top-0 hidden h-dvh shrink-0 overflow-x-hidden overflow-y-auto border-r border-sidebar-border bg-sidebar transition-[width] lg:block",
        collapsed ? "w-[72px]" : "w-[240px]",
      )}
    >
      <SidebarContent
        collapsed={collapsed}
        onSearch={onSearch}
        toggle={
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand menu" : "Collapse menu"}
            aria-expanded={!collapsed}
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground pointer-coarse:size-11"
          >
            <ToggleIcon className="size-3.5" aria-hidden />
          </button>
        }
      />
    </aside>
  );
}
