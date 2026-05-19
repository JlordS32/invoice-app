import { cn } from "@/lib/utils";
import { STATUS_META } from "../constants/status";
import type { InvoiceStatus } from "../types/invoice";

interface StatusPillProps {
  status: InvoiceStatus;
  className?: string;
}

export function StatusPill({ status, className }: StatusPillProps) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em]",
        meta.pillClass,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dotClass)} aria-hidden />
      {meta.label}
    </span>
  );
}
