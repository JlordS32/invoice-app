import { RowCheck } from "@/components/data-table";
import { StatusPill } from "@/components/status-pill";
import { fmtDate, fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { invoiceName } from "../../utils/lifecycle";
import { ClientAvatar, DueNote, InvoiceLink, OwedNote, type InvoiceItemProps } from "./invoice-bits";
import type { InvoiceListProps } from "./invoice-list";

export function InvoiceCards({ invoices, selection, today }: InvoiceListProps) {
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {invoices.map((invoice) => (
        <InvoiceCard
          key={invoice.id}
          invoice={invoice}
          today={today}
          isSelected={selection.selected.has(invoice.id)}
          onToggle={() => selection.toggle(invoice.id)}
        />
      ))}
    </ul>
  );
}

function InvoiceCard({ invoice, today, isSelected, onToggle }: InvoiceItemProps) {
  return (
    <li
      className={cn(
        "relative flex min-w-0 flex-col gap-3.5 rounded-[14px] border bg-card p-5 transition-colors",
        isSelected ? "border-primary" : "border-border hover:border-border-strong",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative z-10 flex">
            <RowCheck
              checked={isSelected}
              onToggle={onToggle}
              ariaLabel={`Select ${invoiceName(invoice)}, ${invoice.client.name}`}
            />
          </span>
          <InvoiceLink invoice={invoice} stretched />
        </div>
        <StatusPill status={invoice.status} />
      </div>
      <div className="flex min-w-0 items-center gap-2.5">
        <ClientAvatar name={invoice.client.name} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{invoice.client.name}</div>
          <div className="truncate text-xs text-muted-foreground">
            {invoice.client.email ?? "No email"}
          </div>
        </div>
      </div>
      {invoice.description && (
        <div className="truncate text-[13px] text-ink-2">{invoice.description}</div>
      )}
      <div className="mt-auto flex items-end justify-between gap-3 border-t border-hairline pt-3.5">
        <div>
          <div className="text-[13px] font-medium">{fmtDate(invoice.paymentDue)}</div>
          <DueNote invoice={invoice} today={today} />
        </div>
        <div className="text-right font-mono text-[18px] font-medium tracking-tight tabular-nums wrap-anywhere">
          {fmtMoney(invoice.total, invoice.currency)}
          <OwedNote invoice={invoice} />
        </div>
      </div>
    </li>
  );
}
