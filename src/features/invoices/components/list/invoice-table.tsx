import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { RowCheck } from "@/components/data-table";
import { StatusPill } from "@/components/status-pill";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fmtDate, fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { invoiceName } from "../../utils/lifecycle";
import { ClientAvatar, DueNote, InvoiceLink, OwedNote, type InvoiceItemProps } from "./invoice-bits";
import type { InvoiceListProps } from "./invoice-list";

const HEAD =
  "h-12 px-3 lg:px-5 font-mono text-[11px] font-medium tracking-[0.1em] text-muted-foreground uppercase";
const CELL = "px-3 py-4 lg:px-5";

export function InvoiceTable({ invoices, selection, today }: InvoiceListProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow className="border-b border-border bg-surface-sunken hover:bg-surface-sunken">
            <TableHead className="w-11 px-4">
              <RowCheck
                checked={selection.isPageSelected}
                indeterminate={selection.isPagePartial}
                onToggle={selection.togglePage}
                ariaLabel="Select every invoice on this page"
              />
            </TableHead>
            <TableHead className={cn(HEAD, "w-[118px] lg:w-[140px]")}>Invoice</TableHead>
            <TableHead className={HEAD}>Client</TableHead>
            <TableHead className={cn(HEAD, "max-xl:hidden")}>For</TableHead>
            <TableHead className={cn(HEAD, "w-[116px] lg:w-[150px]")}>Due</TableHead>
            <TableHead className={cn(HEAD, "w-[128px] lg:w-[144px]")}>Status</TableHead>
            <TableHead className={cn(HEAD, "w-[136px] text-right lg:w-[160px]")}>Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <InvoiceRow
              key={invoice.id}
              invoice={invoice}
              today={today}
              isSelected={selection.selected.has(invoice.id)}
              onToggle={() => selection.toggle(invoice.id)}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function InvoiceRow({ invoice, today, isSelected, onToggle }: InvoiceItemProps) {
  const navigate = useNavigate();
  const openRow = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a, button")) return;
    if (window.getSelection()?.toString()) return;
    void navigate(`/invoices/${invoice.id}`);
  };
  return (
    <TableRow
      onClick={openRow}
      className={cn(
        "cursor-pointer border-b border-hairline last:border-b-0 hover:bg-surface-hover/60",
        isSelected && "bg-primary/5",
      )}
    >
      <TableCell className="w-11 px-4">
        <RowCheck
          checked={isSelected}
          onToggle={onToggle}
          ariaLabel={`Select ${invoiceName(invoice)}, ${invoice.client.name}`}
        />
      </TableCell>
      <TableCell className={cn(CELL, "whitespace-normal wrap-anywhere")}>
        <InvoiceLink invoice={invoice} />
      </TableCell>
      <TableCell className={CELL}>
        <div className="flex items-center gap-3">
          <div className="max-lg:hidden">
            <ClientAvatar name={invoice.client.name} />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[14px] font-medium">{invoice.client.name}</div>
            <div className="truncate text-xs text-muted-foreground">
              {invoice.client.email ?? "No email"}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className={cn(CELL, "text-[13px] text-ink-2 max-xl:hidden")}>
        <div className="truncate">{invoice.description}</div>
      </TableCell>
      <TableCell className={CELL}>
        <div className="text-[13px]">{fmtDate(invoice.paymentDue)}</div>
        <DueNote invoice={invoice} today={today} />
      </TableCell>
      <TableCell className={CELL}>
        <StatusPill status={invoice.status} />
      </TableCell>
      <TableCell className={cn(CELL, "text-right font-medium whitespace-normal tabular-nums")}>
        <span className="wrap-anywhere">{fmtMoney(invoice.total, invoice.currency)}</span>
        <OwedNote invoice={invoice} />
      </TableCell>
    </TableRow>
  );
}
