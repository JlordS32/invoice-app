import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PAPER_INK } from "../../utils/contrast";

export function PaperLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("mb-1 text-[10px] leading-[1.4] tracking-[0.12em] uppercase", className)}
      style={{ fontFamily: "var(--paper-label-font)", color: PAPER_INK.label }}
    >
      {children}
    </div>
  );
}

interface PaperNumberProps {
  children: ReactNode;
  className?: string;
  color?: string;
}

export function PaperNumber({ children, className, color }: PaperNumberProps) {
  return (
    <span
      className={cn("[overflow-wrap:anywhere] tabular-nums", className)}
      style={{ fontFamily: "var(--paper-num-font)", color }}
    >
      {children}
    </span>
  );
}
