import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FileText,
  Home,
  Moon,
  Receipt,
  Settings,
  Sun,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type NavKey = "overview" | "invoices" | "clients" | "insights" | "template" | "settings";

interface NavItem {
  key: NavKey;
  icon: LucideIcon;
  label: string;
}

const PRIMARY: NavItem[] = [
  { key: "overview", icon: Home, label: "Overview" },
  { key: "invoices", icon: Receipt, label: "Invoices" },
  { key: "clients", icon: Users, label: "Clients" },
  { key: "insights", icon: BarChart3, label: "Insights" },
];

const SECONDARY: NavItem[] = [
  { key: "template", icon: FileText, label: "Template" },
  { key: "settings", icon: Settings, label: "Settings" },
];

interface SidebarNavProps {
  active: NavKey;
  onSelect: (k: NavKey) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  dark: boolean;
  onToggleDark: () => void;
}

export function SidebarNav({
  active,
  onSelect,
  collapsed,
  onToggleCollapsed,
  dark,
  onToggleDark,
}: SidebarNavProps) {
  return (
    <aside
      className={cn(
        "flex h-screen shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground transition-[width]",
        collapsed ? "w-[72px]" : "w-[240px]",
      )}
    >
      <Brand collapsed={collapsed} onToggleCollapsed={onToggleCollapsed} />
      <NavGroup label="WORKSPACE" items={PRIMARY} active={active} onSelect={onSelect} collapsed={collapsed} />
      <NavGroup label="CONFIGURE" items={SECONDARY} active={active} onSelect={onSelect} collapsed={collapsed} />
      <div className="mt-auto flex flex-col gap-3">
        <Button
          variant="ghost"
          onClick={onToggleDark}
          className="justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
          {!collapsed && <span>{dark ? "Light mode" : "Dark mode"}</span>}
        </Button>
        <div className="h-px bg-sidebar-border" />
        <UserBlock collapsed={collapsed} />
      </div>
    </aside>
  );
}

function Brand({ collapsed, onToggleCollapsed }: { collapsed: boolean; onToggleCollapsed: () => void }) {
  return (
    <div className="flex items-center gap-3 px-1">
      <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
          <path d="M5 4 L12 18 L19 4 L12 9 Z" fill="currentColor" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">Park Studio</div>
          <div className="truncate font-mono text-[10px] tracking-wider text-sidebar-foreground/60">
            WORKSPACE
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-label="Toggle sidebar"
        className="rounded-md p-1 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      >
        {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
      </button>
    </div>
  );
}

function NavGroup({
  label,
  items,
  active,
  onSelect,
  collapsed,
}: {
  label: string;
  items: NavItem[];
  active: NavKey;
  onSelect: (k: NavKey) => void;
  collapsed: boolean;
}) {
  return (
    <nav className="flex flex-col gap-1">
      {!collapsed && (
        <div className="px-3 pb-1 font-mono text-[10px] tracking-wider text-sidebar-foreground/50">
          {label}
        </div>
      )}
      {items.map((it) => {
        const Icon = it.icon;
        const on = active === it.key;
        return (
          <button
            key={it.key}
            type="button"
            onClick={() => onSelect(it.key)}
            title={it.label}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
              on
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-[18px] shrink-0" strokeWidth={1.6} />
            {!collapsed && <span>{it.label}</span>}
          </button>
        );
      })}
    </nav>
  );
}

function UserBlock({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex items-center gap-3 px-1">
      <Avatar className="size-8">
        <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground text-[11px]">
          OP
        </AvatarFallback>
      </Avatar>
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">Olivia Park</div>
          <div className="truncate text-[11px] text-sidebar-foreground/60">
            olivia@parkstudio.com.au
          </div>
        </div>
      )}
    </div>
  );
}
