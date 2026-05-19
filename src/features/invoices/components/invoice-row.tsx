import { ChevronRight } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { daysUntil, fmtDate, fmtMoney, initials } from "../utils/format";
import type { Invoice } from "../types/invoice";
import { StatusPill } from "./status-pill";

interface InvoiceRowProps {
  invoice: Invoice;
  onOpen?: (id: string) => void;
}

const buildDueLabel = (inv: Invoice) => {
  if (inv.status === "paid") return "Settled";
  const d = daysUntil(inv.paymentDue);
  if (d < 0) return `${Math.abs(d)}d overdue`;
  if (d === 0) return "Due today";
  return `in ${d}d`;
};

export function InvoiceRow({ invoice, onOpen }: InvoiceRowProps) {
  const d = daysUntil(invoice.paymentDue);
  const dueLabel = buildDueLabel(invoice);
  const late = d < 0 && invoice.status !== "paid";

  return (
    <TableRow
      onClick={() => onOpen?.(invoice.id)}
      className="cursor-pointer transition-colors hover:bg-muted/50"
    >
      <TableCell className="font-mono text-xs text-muted-foreground">#{invoice.id}</TableCell>
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar className="size-8">
            <AvatarFallback className="text-[10px] font-medium">
              {initials(invoice.clientName || "—")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="truncate font-medium">{invoice.clientName || "Unnamed"}</div>
            <div className="truncate text-xs text-muted-foreground">
              {invoice.clientEmail || "no email"}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        <div className="truncate">{invoice.description}</div>
      </TableCell>
      <TableCell>
        <div className="text-sm">{fmtDate(invoice.paymentDue)}</div>
        <div className={cn("text-xs text-muted-foreground", late && "text-status-overdue")}>
          {dueLabel}
        </div>
      </TableCell>
      <TableCell>
        <StatusPill status={invoice.status} />
      </TableCell>
      <TableCell className="text-right font-mono font-medium">
        {fmtMoney(invoice.total)}
      </TableCell>
      <TableCell className="w-8 text-muted-foreground">
        <ChevronRight className="size-4" />
      </TableCell>
    </TableRow>
  );
}
