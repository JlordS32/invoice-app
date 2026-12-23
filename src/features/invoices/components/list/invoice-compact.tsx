import { RowCheck } from "@/components/data-table";
import { StatusPill } from "@/components/status-pill";
import { fmtDateShort, fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { invoiceName } from "../../utils/lifecycle";
import { InvoiceLink, type InvoiceItemProps } from "./invoice-bits";
import type { InvoiceListProps } from "./invoice-list";

export function InvoiceCompact({ invoices, selection, today }: InvoiceListProps) {
  return (
    <ul className="@container overflow-hidden rounded-[14px] border border-border bg-card">
      {invoices.map((invoice) => (
        <CompactRow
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

function CompactRow({ invoice, isSelected, onToggle }: InvoiceItemProps) {
  return (
    <li
      className={cn(
        "relative grid grid-cols-[20px_96px_minmax(0,1fr)_56px_92px_104px] items-center gap-3 @4xl:grid-cols-[20px_110px_minmax(0,1fr)_64px_110px_minmax(120px,auto)] @4xl:gap-4 border-b border-hairline px-4 py-2.5 last:border-b-0 hover:bg-surface-hover/60",
        isSelected && "bg-primary/5",
      )}
    >
      <span className="relative z-10 flex">
        <RowCheck
          checked={isSelected}
          onToggle={onToggle}
          ariaLabel={`Select ${invoiceName(invoice)}, ${invoice.client.name}`}
        />
      </span>
      <InvoiceLink invoice={invoice} stretched />
      <span className="truncate text-sm font-medium">{invoice.client.name}</span>
      <span className="font-mono text-xs text-muted-foreground">
        <span className="sr-only">Due </span>
        {fmtDateShort(invoice.paymentDue)}
      </span>
      <span>
        <StatusPill status={invoice.status} />
      </span>
      <span className="text-right font-mono text-sm font-medium tabular-nums">
        {fmtMoney(invoice.total, invoice.currency)}
      </span>
    </li>
  );
}
