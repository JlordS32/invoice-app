import { useState } from "react";
import { Menu, Search } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSettings } from "@/features/settings";
import { SidebarContent } from "./sidebar-content";

const BUTTON_CLASS =
  "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-sidebar-foreground/85 hover:bg-sidebar-accent";

export function TopBar({ onSearch }: { onSearch: () => void }) {
  const [open, setOpen] = useState(false);
  const { data: settings } = useSettings();
  const close = () => setOpen(false);

  return (
    <header className="no-print sticky top-0 z-40 flex h-14 items-center gap-1 bg-sidebar px-2 text-sidebar-foreground lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger aria-label="Open menu" className={BUTTON_CLASS}>
          <Menu className="size-5" aria-hidden />
        </SheetTrigger>
        <SheetContent
          side="left"
          className="w-[280px] max-w-[85vw] overflow-y-auto border-sidebar-border bg-sidebar p-0 [&>[data-slot=sheet-close]]:top-4 [&>[data-slot=sheet-close]]:text-sidebar-foreground"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Go to a page or change how it looks</SheetDescription>
          <SidebarContent
            collapsed={false}
            onNavigate={close}
            onSearch={() => {
              close();
              onSearch();
            }}
            toggle={<span className="w-9" />}
          />
        </SheetContent>
      </Sheet>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
        {settings?.business.displayName || "Invoice App"}
      </span>
      <button type="button" onClick={onSearch} aria-label="Search" className={BUTTON_CLASS}>
        <Search className="size-5" aria-hidden />
      </button>
    </header>
  );
}
