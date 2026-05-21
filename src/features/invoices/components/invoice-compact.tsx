import { ChevronRight } from "lucide-react";
import { RowCheck } from "@/components/data-table";
import { cn } from "@/lib/utils";
import { fmtDateShort, fmtMoney } from "../utils/format";
import type { Invoice } from "../types/invoice";
import { StatusPill } from "@/components/status-pill";

interface InvoiceCompactProps {
  invoices: Invoice[];
  onOpen?: (id: string) => void;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
}

export function InvoiceCompact({
  invoices,
  onOpen,
  selected,
  onToggleSelect,
}: InvoiceCompactProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card">
      {invoices.map((inv) => (
        <InvoiceCompactRow
          key={inv.id}
          invoice={inv}
          onOpen={onOpen}
          isSelected={selected.has(inv.id)}
          onToggleSelect={onToggleSelect}
        />
      ))}
    </div>
  );
}

interface InvoiceCompactRowProps {
  invoice: Invoice;
  onOpen?: (id: string) => void;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
}

function InvoiceCompactRow({
  invoice,
  onOpen,
  isSelected,
  onToggleSelect,
}: InvoiceCompactRowProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen?.(invoice.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          onOpen?.(invoice.id);
        }
      }}
      className={cn(
        "group grid w-full cursor-pointer grid-cols-[28px_90px_minmax(0,1.6fr)_80px_96px_minmax(0,1fr)_16px] items-center gap-3.5 border-b border-border px-[18px] py-3 text-left transition-colors last:border-b-0 hover:bg-muted/50",
        isSelected && "bg-primary/5",
      )}
    >
      <RowCheck
        checked={isSelected}
        onToggle={() => onToggleSelect(invoice.id)}
        ariaLabel={`Select invoice ${invoice.id}`}
      />
      <span className="font-mono text-[13px] font-medium text-muted-foreground">
        #{invoice.id}
      </span>
      <span className="truncate text-sm font-medium">
        {invoice.clientName || "Unnamed"}
      </span>
      <span className="font-mono text-xs text-muted-foreground">
        {fmtDateShort(invoice.paymentDue)}
      </span>
      <span className="hidden sm:inline-flex">
        <StatusPill status={invoice.status} />
      </span>
      <span className="text-right font-mono text-sm font-medium tabular-nums">
        {fmtMoney(invoice.total)}
      </span>
      <ChevronRight className="size-3.5 justify-self-end text-muted-foreground transition-colors group-hover:text-primary" />
    </div>
  );
}
