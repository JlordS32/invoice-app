import { fmtMoney } from "../utils/format";
import type { Invoice, InvoiceLineItem } from "../types/invoice";

interface InvoiceLineItemsProps {
  invoice: Invoice;
}

export function InvoiceLineItems({ invoice }: InvoiceLineItemsProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-border bg-muted/50 px-5 py-4">
        <LineHeader />
        <div className="divide-y divide-border/60">
          {invoice.items.map((it, i) => (
            <LineRow key={`${it.name}-${i}`} item={it} />
          ))}
        </div>
      </div>
      <GrandTotal invoice={invoice} />
    </div>
  );
}

function LineHeader() {
  return (
    <div className="grid grid-cols-[1.6fr_80px_1fr_1fr] gap-4 border-b border-border/60 pb-3 font-mono text-[11px] tracking-wider text-muted-foreground">
      <div>ITEM</div>
      <div className="text-center">QTY</div>
      <div className="text-right">UNIT PRICE</div>
      <div className="text-right">TOTAL</div>
    </div>
  );
}

function LineRow({ item }: { item: InvoiceLineItem }) {
  return (
    <div className="grid grid-cols-[1.6fr_80px_1fr_1fr] items-center gap-4 py-2.5 text-sm">
      <div className="font-medium">{item.name}</div>
      <div className="text-center font-mono tabular-nums">{item.quantity}</div>
      <div className="text-right font-mono tabular-nums">{fmtMoney(item.price)}</div>
      <div className="text-right font-mono font-medium tabular-nums">{fmtMoney(item.total)}</div>
    </div>
  );
}

function GrandTotal({ invoice }: { invoice: Invoice }) {
  const count = invoice.items.length;
  return (
    <div className="flex items-center justify-between rounded-xl bg-foreground px-7 py-5 text-background">
      <div>
        <div className="font-mono text-[11px] tracking-wider opacity-70">AMOUNT DUE</div>
        <div className="mt-1 text-[13px] opacity-60">
          {count} line item{count === 1 ? "" : "s"} · USD
        </div>
      </div>
      <div className="font-mono text-[28px] font-medium tracking-tight tabular-nums">
        {fmtMoney(invoice.total)}
      </div>
    </div>
  );
}
