import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsCut } from "../hooks/use-is-cut";

export function ReportTable({ label, children }: { label: string; children: ReactNode }) {
  const { ref, isCut } = useIsCut<HTMLDivElement>();
  return (
    <div>
      {isCut && (
        <p className="mb-1 flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
          Scroll sideways for more
          <ArrowRight className="size-3.5" aria-hidden />
        </p>
      )}
      <div
        ref={ref}
        className="overflow-x-auto"
        tabIndex={isCut ? 0 : undefined}
        role="region"
        aria-label={label}
      >
        <table className="w-full text-xs sm:text-[13px]">{children}</table>
      </div>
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
