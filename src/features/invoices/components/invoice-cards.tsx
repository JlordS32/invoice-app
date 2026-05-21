import { ArrowUpRight } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { fmtDate, fmtMoney, initials } from "../utils/format";
import { buildDueLabel, isLate } from "../utils/due-label";
import type { Invoice } from "../types/invoice";
import { StatusPill } from "@/components/status-pill";

interface InvoiceCardsProps {
  invoices: Invoice[];
  onOpen?: (id: string) => void;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
}

export function InvoiceCards({
  invoices,
  onOpen,
  selected,
  onToggleSelect,
}: InvoiceCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {invoices.map((inv) => (
        <InvoiceCard
          key={inv.id}
          invoice={inv}
          isSelected={selected.has(inv.id)}
          onOpen={onOpen}
          onToggleSelect={onToggleSelect}
        />
      ))}
    </div>
  );
}

interface InvoiceCardProps {
  invoice: Invoice;
  isSelected: boolean;
  onOpen?: (id: string) => void;
  onToggleSelect: (id: string) => void;
}

function InvoiceCard({
  invoice,
  isSelected,
  onOpen,
  onToggleSelect,
}: InvoiceCardProps) {
  const dueLabel = buildDueLabel(invoice, { prefixDue: true });
  const late = isLate(invoice);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={() => onToggleSelect(invoice.id)}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          onToggleSelect(invoice.id);
        }
      }}
      className={cn(
        "flex w-full cursor-pointer flex-col gap-3.5 rounded-[14px] border border-border bg-card p-5 text-left outline-none transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40",
        isSelected
          ? "border-primary shadow-md shadow-[0_0_0_1px_var(--color-primary)]"
          : "hover:-translate-y-px hover:border-foreground/20 hover:shadow-md",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[13px] font-medium text-muted-foreground">
          #{invoice.id}
        </span>
        <div className="inline-flex items-center gap-2">
          <StatusPill status={invoice.status} />
          <OpenButton invoiceId={invoice.id} onOpen={onOpen} />
        </div>
      </div>
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar className="size-8">
          <AvatarFallback className="bg-[#3F4267] text-[10px] font-medium text-white">
            {initials(invoice.clientName || "-")}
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
        {invoice.description || "-"}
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
    </div>
  );
}

function OpenButton({
  invoiceId,
  onOpen,
}: {
  invoiceId: string;
  onOpen?: (id: string) => void;
}) {
  return (
    <button
      type="button"
      aria-label="Open invoice"
      title="Open invoice"
      onClick={(event) => {
        event.stopPropagation();
        onOpen?.(invoiceId);
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
      }}
      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-muted text-muted-foreground outline-none transition-colors hover:bg-primary/10 hover:text-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <ArrowUpRight className="size-3.5" />
    </button>
  );
}
