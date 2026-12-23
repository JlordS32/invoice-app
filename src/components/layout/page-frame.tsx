import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[1440px] flex-col gap-4 sm:gap-6 px-[clamp(16px,3.6vw,56px)] pt-[clamp(24px,3.4vw,48px)] pb-24",
        className,
      )}
    >
      {children}
    </div>
  );
}
