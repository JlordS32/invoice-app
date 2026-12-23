import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { NavItem } from "./nav-items";

interface NavGroupProps {
  label: string;
  items: NavItem[];
  collapsed: boolean;
  onNavigate?: () => void;
}

export function NavGroup({ label, items, collapsed, onNavigate }: NavGroupProps) {
  return (
    <nav aria-label={label} className="flex flex-col gap-1">
      {!collapsed && (
        <div
          aria-hidden
          className="px-3 pb-1 font-mono text-[10px] tracking-wider text-sidebar-foreground/65 uppercase"
        >
          {label}
        </div>
      )}
      {items.map(({ to, end, icon: Icon, label: itemLabel }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          title={collapsed ? itemLabel : undefined}
          aria-label={itemLabel}
          className={({ isActive }) =>
            cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors pointer-coarse:min-h-11",
              collapsed && "justify-center",
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:top-2 before:bottom-2 before:left-0 before:w-0.5 before:rounded-r before:bg-[#A695FF] before:content-['']"
                : "text-sidebar-foreground/70 hover:bg-white/5 hover:text-sidebar-foreground",
            )
          }
        >
          <Icon className="size-[18px] shrink-0" strokeWidth={1.6} aria-hidden />
          {!collapsed && <span>{itemLabel}</span>}
        </NavLink>
      ))}
    </nav>
  );
}
