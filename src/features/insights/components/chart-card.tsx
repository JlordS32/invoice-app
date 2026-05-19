import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  children: ReactNode;
  className?: string;
}

export function ChartCard({ children, className }: ChartCardProps) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-2xl border border-border bg-card px-6 py-6",
        className,
      )}
    >
      {children}
    </section>
  );
}

interface ChartHeadProps {
  eyebrow: string;
  title?: ReactNode;
  right?: ReactNode;
}

export function ChartHead({ eyebrow, title, right }: ChartHeadProps) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
          {eyebrow}
        </div>
        {title != null && (
          <div className="mt-1 text-[22px] font-medium leading-tight tracking-tight">
            {title}
          </div>
        )}
      </div>
      {right}
    </div>
  );
}
