import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  eyebrow?: string;
  title: ReactNode;
  action?: ReactNode;
  tone?: "default" | "danger" | "ok";
  children?: ReactNode;
  className?: string;
}

const toneClass = {
  default: "border-border bg-card",
  danger: "border-status-overdue/25 bg-card",
  ok: "border-status-paid/25 bg-status-paid-bg/40",
} as const;

export function SectionCard({
  eyebrow,
  title,
  action,
  tone = "default",
  children,
  className,
}: SectionCardProps) {
  return (
    <section
      className={cn(
        "rounded-[14px] border min-w-0 px-4 sm:px-[22px] py-5",
        toneClass[tone],
        className,
      )}
    >
      <header className="mb-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && (
            <div className="mb-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink-3">
              {eyebrow}
            </div>
          )}
          <h2 className="text-[18px] font-medium leading-tight tracking-[-0.015em]">
            {title}
          </h2>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      {children}
    </section>
  );
}
