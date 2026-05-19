import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { fmtDate, fmtMoney, initials } from "../utils/format";
import { buildDueLabel, isLate } from "../utils/due-label";
import type { Invoice } from "../types/invoice";
import { StatusPill } from "./status-pill";

interface InvoiceCardsProps {
  invoices: Invoice[];
  onOpen?: (id: string) => void;
}

export function InvoiceCards({ invoices, onOpen }: InvoiceCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {invoices.map((inv) => (
        <InvoiceCard key={inv.id} invoice={inv} onOpen={onOpen} />
      ))}
    </div>
  );
}

function InvoiceCard({ invoice, onOpen }: { invoice: Invoice; onOpen?: (id: string) => void }) {
  const dueLabel = buildDueLabel(invoice, { prefixDue: true });
  const late = isLate(invoice);

  return (
    <button
      type="button"
      onClick={() => onOpen?.(invoice.id)}
      className="flex w-full flex-col gap-3.5 rounded-[14px] border border-border bg-card p-5 text-left transition-all hover:-translate-y-px hover:border-foreground/20 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[13px] font-medium text-muted-foreground">
          #{invoice.id}
        </span>
        <StatusPill status={invoice.status} />
      </div>
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar className="size-8">
          <AvatarFallback className="text-[10px] font-medium">
            {initials(invoice.clientName || "—")}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">
            {invoice.clientName || "Unnamed"}
          </div>
          <div className="truncate text-xs text-muted-foreground">
            {invoice.clientEmail || "no email"}
          </div>
        </div>
      </div>
      <div className="truncate border-y border-border py-2.5 text-[13px] text-foreground/80">
        {invoice.description || "—"}
      </div>
      <div className="grid grid-cols-[1fr_auto] items-end gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
            DUE
          </span>
          <div className="text-[13px] font-medium">{fmtDate(invoice.paymentDue)}</div>
          <div
            className={cn(
              "text-[11px] text-muted-foreground",
              late && "font-medium text-status-overdue",
            )}
          >
            {dueLabel}
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
            AMOUNT
          </span>
          <div className="font-mono text-[20px] font-medium tracking-tight tabular-nums">
            {fmtMoney(invoice.total)}
          </div>
        </div>
      </div>
    </button>
  );
}
