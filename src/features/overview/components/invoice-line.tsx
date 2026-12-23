import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { InvoiceSummary } from "@shared/contract";
import { fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

interface InvoiceLineProps {
  invoice: InvoiceSummary;
  note: string;
  late?: boolean;
  amount: number;
  actions?: ReactNode;
}

export function InvoiceLine({ invoice, note, late, amount, actions }: InvoiceLineProps) {
  return (
    <li className="flex flex-col gap-x-4 gap-y-2 border-t @2xl:flex-row @2xl:items-center border-hairline py-3 first:border-t-0 first:pt-0 last:pb-0">
      <Link
        to={`/invoices/${invoice.id}`}
        className="group flex min-w-0 flex-1 flex-col justify-center pointer-coarse:min-h-11 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="truncate text-sm font-medium group-hover:underline">
            {invoice.client.name}
          </span>
          <span className="text-sm font-medium whitespace-nowrap tabular-nums">
            {fmtMoney(amount, invoice.currency)}
          </span>
        </span>
        <span className="mt-0.5 flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
          <span className="line-clamp-2 wrap-anywhere">
            <span className="font-mono">{invoice.number ?? "Draft"}</span>
            {invoice.description && ` · ${invoice.description}`}
          </span>
          <span className={cn("shrink-0", late && "font-medium text-status-overdue-fg")}>
            {note}
          </span>
        </span>
      </Link>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </li>
  );
}
