import type { ReactNode } from "react";
import { LogOut, Moon, Search, Sun, type LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSettings } from "@/features/settings";
import { useLogout, useSession } from "@/features/system";
import { showApiError } from "@/lib/api-error";
import { initials } from "@/lib/format";
import { isMac } from "@/lib/platform";
import { useTheme } from "@/lib/use-theme";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";
import { NavGroup } from "./nav-group";
import { CONFIGURE_ITEMS, WORKSPACE_ITEMS } from "./nav-items";

interface SidebarContentProps {
  collapsed: boolean;
  onSearch: () => void;
  onNavigate?: () => void;
  toggle?: ReactNode;
}

export function SidebarContent({ collapsed, onSearch, onNavigate, toggle }: SidebarContentProps) {
  const { data: settings } = useSettings();
  const { data: session } = useSession();
  const { dark, toggleDark } = useTheme();
  const logout = useLogout();
  const businessName = settings?.business.displayName || "Invoice App";
  const ownerName = settings?.business.ownerName;

  return (
    <div className="flex min-h-full flex-col gap-6 p-3 text-sidebar-foreground">
      <div className={cn("flex px-1", collapsed ? "flex-col items-center gap-2" : "items-center gap-3")}>
        <BrandMark />
        {!collapsed && (
          <div className="min-w-0 flex-1 truncate text-sm font-semibold" title={businessName}>
            {businessName}
          </div>
        )}
        {toggle}
      </div>
      <SidebarButton icon={Search} label="Search" shortcut={isMac() ? "Cmd K" : "Ctrl K"} collapsed={collapsed} onClick={onSearch} />
      <NavGroup label="Workspace" items={WORKSPACE_ITEMS} collapsed={collapsed} onNavigate={onNavigate} />
      <div className="mt-auto flex flex-col gap-3">
        <NavGroup label="Configure" items={CONFIGURE_ITEMS} collapsed={collapsed} onNavigate={onNavigate} />
        <div className="h-px bg-sidebar-border" />
        <SidebarButton
          icon={dark ? Sun : Moon}
          label={dark ? "Light mode" : "Dark mode"}
          collapsed={collapsed}
          onClick={toggleDark}
        />
        {session?.required && (
          <SidebarButton
            icon={LogOut}
            label="Sign out"
            collapsed={collapsed}
            onClick={() => logout.mutate(undefined, { onError: showApiError })}
          />
        )}
        {ownerName && <Owner name={ownerName} collapsed={collapsed} />}
      </div>
    </div>
  );
}

interface SidebarButtonProps {
  icon: LucideIcon;
  label: string;
  shortcut?: string;
  collapsed: boolean;
  onClick: () => void;
}

function SidebarButton({ icon: Icon, label, shortcut, collapsed, onClick }: SidebarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={collapsed ? label : undefined}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-white/5 hover:text-sidebar-foreground pointer-coarse:min-h-11",
        collapsed && "justify-center",
        shortcut && "bg-white/5",
      )}
    >
      <Icon className="size-[18px] shrink-0" strokeWidth={1.6} aria-hidden />
      {!collapsed && <span>{label}</span>}
      {!collapsed && shortcut && (
        <kbd aria-hidden className="ml-auto rounded whitespace-nowrap border border-white/15 px-1.5 text-[11px]">
          {shortcut}
        </kbd>
      )}
    </button>
  );
}

function Owner({ name, collapsed }: { name: string; collapsed: boolean }) {
  return (
    <>
      <div className="h-px bg-sidebar-border" />
      <div className={cn("flex items-center gap-3 px-1", collapsed && "justify-center")}>
        <Avatar className="size-8" title={name}>
          <AvatarFallback className="bg-sidebar-accent text-[11px] text-sidebar-accent-foreground">
            {initials(name)}
          </AvatarFallback>
        </Avatar>
        {!collapsed && <div className="min-w-0 flex-1 truncate text-sm font-medium">{name}</div>}
      </div>
    </>
  );
}
