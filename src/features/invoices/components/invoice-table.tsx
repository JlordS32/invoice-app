import { RowCheck } from "@/components/data-table";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Invoice } from "../types/invoice";
import { InvoiceRow } from "./invoice-row";

interface InvoiceTableProps {
  invoices: Invoice[];
  onOpen?: (id: string) => void;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  allSelected: boolean;
  someSelected: boolean;
}

const HEADERS = ["INVOICE", "CLIENT", "PROJECT", "DUE", "STATUS"];

export function InvoiceTable({
  invoices,
  onOpen,
  selected,
  onToggleSelect,
  onToggleAll,
  allSelected,
  someSelected,
}: InvoiceTableProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-border bg-muted/40 hover:bg-muted/40">
            <TableHead className="h-12 w-[44px] px-4">
              <RowCheck
                checked={allSelected}
                indeterminate={someSelected}
                onToggle={onToggleAll}
                ariaLabel="Select all invoices"
              />
            </TableHead>
            {HEADERS.map((h) => (
              <TableHead
                key={h}
                className="h-12 px-6 font-mono text-[11px] font-medium tracking-[0.1em] text-muted-foreground"
              >
                {h}
              </TableHead>
            ))}
            <TableHead className="h-12 px-6 text-right font-mono text-[11px] font-medium tracking-[0.1em] text-muted-foreground">
              AMOUNT
            </TableHead>
            <TableHead className="h-12 w-8" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((inv) => (
            <InvoiceRow
              key={inv.id}
              invoice={inv}
              onOpen={onOpen}
              isSelected={selected.has(inv.id)}
              onToggleSelect={onToggleSelect}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
