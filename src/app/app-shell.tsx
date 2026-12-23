import { useState, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { SearchPalette, ShortcutsDialog, useShortcuts } from "@/features/search";
import { DemoBanner } from "@/features/system";
import { useFocusHeading } from "./use-focus-heading";

type Overlay = "search" | "shortcuts" | null;

export function AppShell({ children }: { children: ReactNode }) {
  const [overlay, setOverlay] = useState<Overlay>(null);
  const mainRef = useFocusHeading();
  const openSearch = () => setOverlay("search");
  useShortcuts({ onSearch: openSearch, onHelp: () => setOverlay("shortcuts") });

  return (
    <div className="min-h-dvh bg-background text-foreground lg:flex">
      <a
        href="#main"
        className="sr-only z-[120] rounded-full bg-primary px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the page
      </a>
      <Sidebar onSearch={openSearch} />
      <TopBar onSearch={openSearch} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DemoBanner />
        <main id="main" ref={mainRef} tabIndex={-1} className="min-w-0 flex-1 overflow-x-clip">
          {children}
        </main>
      </div>
      {overlay === "search" && <SearchPalette onClose={() => setOverlay(null)} />}
      {overlay === "shortcuts" && <ShortcutsDialog onClose={() => setOverlay(null)} />}
    </div>
  );
}
