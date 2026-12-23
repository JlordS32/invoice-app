import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ReportTable({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full text-xs sm:text-[13px]">{children}</table>
    </div>
  );
}

export function ReportHead({ first, children }: { first?: boolean; children: ReactNode }) {
  return (
    <th
      scope="col"
      className={cn(
        "py-2 align-bottom text-xs font-medium text-muted-foreground",
        first ? "text-left" : "pl-2 text-right sm:pl-3",
      )}
    >
      {children}
    </th>
  );
}

export function ReportAmount({ children }: { children: ReactNode }) {
  return (
    <td className="py-2.5 pl-2 text-right whitespace-nowrap tabular-nums sm:pl-3">{children}</td>
  );
}
