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
}

const HEADERS = ["INVOICE", "CLIENT", "PROJECT", "DUE", "STATUS"];

export function InvoiceTable({ invoices, onOpen }: InvoiceTableProps) {
  return (
    <div className="overflow-hidden rounded-[14px] border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-border bg-muted/40 hover:bg-muted/40">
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
            <InvoiceRow key={inv.id} invoice={inv} onOpen={onOpen} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
