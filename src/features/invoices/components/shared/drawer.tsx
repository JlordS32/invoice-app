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
  side?: "left" | "right";
  eyebrow: string;
  title: ReactNode;
  description: string;
  children: ReactNode;
}

const SIDE_CLASS = {
  left: "sm:w-[min(680px,calc(100vw-var(--sidebar-w,0px)))] sm:data-[side=left]:left-[var(--sidebar-w,0px)]",
  right: "sm:w-[min(540px,100vw)]",
} as const;

export function Drawer({
  onClose,
  side = "right",
  eyebrow,
  title,
  description,
  children,
}: DrawerProps) {
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={side}
        className={cn("flex w-full max-w-none flex-col gap-0 bg-card p-0", SIDE_CLASS[side])}
      >
        <SheetHeader className="border-b border-border px-5 py-5 pr-14 sm:px-8 sm:py-6">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
            {eyebrow}
          </span>
          <SheetTitle className="text-[22px] font-medium tracking-tight wrap-anywhere sm:text-[26px]">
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
    <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8">
      {children}
    </div>
  );
}

export function DrawerFooter({ children }: { children: ReactNode }) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-sunken px-5 py-4 sm:px-8">
      {children}
    </footer>
  );
}
