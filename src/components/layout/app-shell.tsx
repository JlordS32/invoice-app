import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { SidebarNav } from "./sidebar-nav";

interface AppShellProps {
  children: ReactNode;
}

const SIDEBAR_W_OPEN = "240px";
const SIDEBAR_W_COLLAPSED = "72px";

export function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const shellStyle = {
    "--sidebar-w": collapsed ? SIDEBAR_W_COLLAPSED : SIDEBAR_W_OPEN,
  } as CSSProperties;

  return (
    <div
      className="flex h-screen overflow-hidden bg-background text-foreground"
      style={shellStyle}
    >
      <SidebarNav
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
      />
      <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden">{children}</main>
    </div>
  );
}
