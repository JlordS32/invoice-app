import { Link } from "react-router-dom";
import type { InvoiceSummary } from "@shared/contract";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { fmtMoney, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { invoiceName } from "../../utils/lifecycle";
import { dueLabel } from "../../utils/due-label";

export interface InvoiceItemProps {
  invoice: InvoiceSummary;
  today: string | undefined;
  isSelected: boolean;
  onToggle: () => void;
}

export function InvoiceLink({ invoice, stretched = false }: { invoice: InvoiceSummary; stretched?: boolean }) {
  return (
    <Link
      to={`/invoices/${invoice.id}`}
      aria-label={`${invoiceName(invoice)}, ${invoice.client.name}`}
      className={cn(
        "rounded font-mono text-[13px] font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50",
        stretched && "after:absolute after:inset-0 after:rounded-[inherit]",
      )}
    >
      {invoice.number ?? "Draft"}
    </Link>
  );
}

export function ClientAvatar({ name }: { name: string }) {
  return (
    <Avatar className="size-9 shrink-0" aria-hidden>
      <AvatarFallback className="bg-avatar text-[12px] font-medium text-white">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function DueNote({ invoice, today }: { invoice: InvoiceSummary; today: string | undefined }) {
  return (
    <div
      className={cn(
        "text-xs text-muted-foreground",
        invoice.status === "overdue" && "font-medium text-status-overdue-fg",
      )}
    >
      {dueLabel(invoice, today)}
    </div>
  );
}

export function OwedNote({ invoice }: { invoice: InvoiceSummary }) {
  if (invoice.amountPaid === 0 || invoice.amountDue === 0) return null;
  return (
    <div className="text-xs font-normal text-muted-foreground">
      {fmtMoney(invoice.amountDue, invoice.currency)} owed
    </div>
  );
}
