import { ChevronRight } from "lucide-react";
import { RowCheck } from "@/components/data-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { fmtDate, fmtMoney, initials } from "../utils/format";
import { buildDueLabel, isLate } from "../utils/due-label";
import type { Invoice } from "../types/invoice";
import { StatusPill } from "@/components/status-pill";

interface InvoiceRowProps {
  invoice: Invoice;
  onOpen?: (id: string) => void;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
}

const cellBase = "px-6 py-5 align-middle";

export function InvoiceRow({
  invoice,
  onOpen,
  isSelected,
  onToggleSelect,
}: InvoiceRowProps) {
  const late = isLate(invoice);
  const dueLabel = buildDueLabel(invoice);

  return (
    <TableRow
      onClick={() => onOpen?.(invoice.id)}
      className={cn(
        "cursor-pointer border-b border-hairline transition-colors last:border-b-0 hover:bg-muted/60",
        isSelected && "bg-primary/5",
      )}
    >
      <TableCell className={cn(cellBase, "w-[44px] px-4")}>
        <RowCheck
          checked={isSelected}
          onToggle={() => onToggleSelect(invoice.id)}
          ariaLabel={`Select invoice ${invoice.id}`}
        />
      </TableCell>
      <TableCell className={cn(cellBase, "w-[120px] font-mono text-[13px] font-medium text-foreground")}>
        #{invoice.id}
      </TableCell>
      <TableCell className={cellBase}>
        <div className="flex items-center gap-3">
          <Avatar className="size-9 shrink-0">
            <AvatarFallback className="bg-[#3F4267] text-[12px] font-medium text-white">
              {initials(invoice.clientName || "-")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="truncate text-[14px] font-medium text-foreground">
              {invoice.clientName || "Unnamed"}
            </div>
            <div className="truncate text-[12px] text-muted-foreground">
              {invoice.clientEmail || "no email"}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className={cn(cellBase, "text-[13px] text-ink-2")}>
        <div className="truncate">{invoice.description}</div>
      </TableCell>
      <TableCell className={cn(cellBase, "w-[140px]")}>
        <div className="text-[13px] text-foreground">{fmtDate(invoice.paymentDue)}</div>
        <div
          className={cn(
            "mt-0.5 font-mono text-[11px] text-muted-foreground",
            late && "font-medium text-status-overdue-fg",
          )}
        >
          {dueLabel}
        </div>
      </TableCell>
      <TableCell className={cn(cellBase, "w-[110px]")}>
        <StatusPill status={invoice.status} />
      </TableCell>
      <TableCell className={cn(cellBase, "w-[130px] text-right font-medium tabular-nums")}>
        {fmtMoney(invoice.total)}
      </TableCell>
      <TableCell className={cn(cellBase, "w-8 text-muted-foreground")}>
        <ChevronRight className="size-4" />
      </TableCell>
    </TableRow>
  );
}
