import { useEffect, useState, type ReactNode } from "react";
import { SidebarNav, type NavKey } from "./sidebar-nav";

interface AppShellProps {
  active: NavKey;
  onNavigate: (k: NavKey) => void;
  children: ReactNode;
}

export function AppShell({ active, onNavigate, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(true);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <SidebarNav
        active={active}
        onSelect={onNavigate}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
      />
      <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden">{children}</main>
    </div>
  );
}
