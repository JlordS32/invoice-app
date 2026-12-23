import type { ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface DrawerProps {
  onClose: () => void;
  width?: "narrow" | "wide";
  title: ReactNode;
  description: string;
  children: ReactNode;
}

const WIDTH_CLASS = {
  narrow: "sm:w-[min(540px,100vw)]",
  wide: "sm:w-[min(680px,100vw)]",
} as const;

export function Drawer({ onClose, width = "narrow", title, description, children }: DrawerProps) {
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className={cn(
          "flex w-full max-w-none flex-col gap-0 bg-card p-0 short:scroll-pb-20 short:overflow-y-auto",
          WIDTH_CLASS[width],
        )}
      >
        <SheetHeader className="shrink-0 gap-1 border-b border-border px-5 py-5 pr-14 sm:px-8 sm:pr-16 short:py-3">
          <SheetTitle className="text-[22px] leading-tight font-medium tracking-tight wrap-anywhere sm:text-[26px] short:text-lg">
            {title}
          </SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export function DrawerBody({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 short:flex-none short:gap-6 short:overflow-visible short:py-4">
      {children}
    </div>
  );
}

export function DrawerFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-sunken px-5 py-4 sm:px-8 short:sticky short:bottom-0 short:z-10 short:mt-auto short:gap-2 short:py-2 max-sm:short:px-3">
      {children}
    </footer>
  );
}
