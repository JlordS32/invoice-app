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
import { NavLink } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useProfileSettings } from "@/features/settings";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
  end?: boolean;
}

const PRIMARY: NavItem[] = [
  { to: "/", icon: Home, label: "Overview", end: true },
  { to: "/invoices", icon: Receipt, label: "Invoices" },
  { to: "/clients", icon: Users, label: "Clients" },
  { to: "/insights", icon: BarChart3, label: "Insights" },
];

const SECONDARY: NavItem[] = [
  { to: "/template", icon: FileText, label: "Template" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

interface SidebarNavProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  dark: boolean;
  onToggleDark: () => void;
}

export function SidebarNav({
  collapsed,
  onToggleCollapsed,
  dark,
  onToggleDark,
}: SidebarNavProps) {
  return (
    <aside
      className={cn(
        "no-print flex h-screen shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-3 text-sidebar-foreground transition-[width]",
        collapsed ? "w-[72px]" : "w-[240px]",
      )}
    >
      <Brand collapsed={collapsed} onToggleCollapsed={onToggleCollapsed} />
      <NavGroup label="WORKSPACE" items={PRIMARY} collapsed={collapsed} />
      <div className="mt-auto flex flex-col gap-3">
        <NavGroup label="CONFIGURE" items={SECONDARY} collapsed={collapsed} />
        <div className="h-px bg-sidebar-border" />
        <Button
          variant="ghost"
          onClick={onToggleDark}
          className="justify-start gap-3 rounded-lg text-sidebar-foreground/55 hover:bg-white/5 hover:text-sidebar-foreground"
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
    <div
      className={cn(
        "flex px-1",
        collapsed ? "flex-col items-center gap-2" : "items-center gap-3",
      )}
    >
      <div className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-primary text-primary-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-1/2 after:rounded-tl-[12px] after:bg-white/10 after:content-['']">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" className="relative z-10">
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
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      >
        {collapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
      </button>
    </div>
  );
}

function NavGroup({
  label,
  items,
  collapsed,
}: {
  label: string;
  items: NavItem[];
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
        return (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            title={it.label}
            className={({ isActive }) =>
              cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:left-0 before:top-2 before:bottom-2 before:w-0.5 before:rounded-r before:bg-primary before:content-['']"
                  : "text-sidebar-foreground/55 hover:bg-white/5 hover:text-sidebar-foreground",
              )
            }
          >
            <Icon className="size-[18px] shrink-0" strokeWidth={1.6} />
            {!collapsed && <span>{it.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );
}

function UserBlock({ collapsed }: { collapsed: boolean }) {
  const { value: profile } = useProfileSettings();
  return (
    <div className="flex items-center gap-3 px-1">
      <Avatar className="size-8">
        <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground text-[11px]">
          {initials(profile.name || "?")}
        </AvatarFallback>
      </Avatar>
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{profile.name}</div>
          <div className="truncate text-[11px] text-sidebar-foreground/60">
            {profile.email}
          </div>
        </div>
      )}
    </div>
  );
}
