import { Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/data-table";
import { fmtMoney } from "../utils/format";
import { currentQuarterLabel } from "../utils/quarter";
import type { Invoice } from "../types/invoice";

interface InvoicePageHeaderProps {
  invoices: Invoice[];
  onNewInvoice?: () => void;
  onExport?: () => void;
}

const computeSubtitle = (invoices: Invoice[]) => {
  const total = invoices.length;
  const outstandingSum = invoices
    .filter((i) => i.status !== "paid")
    .reduce((s, i) => s + i.total, 0);
  const liveCount = invoices.filter((i) => i.status !== "paid" && i.status !== "draft").length;
  return `${total} total · ${fmtMoney(outstandingSum)} outstanding across ${liveCount} live invoices.`;
};

export function InvoicePageHeader({ invoices, onNewInvoice, onExport }: InvoicePageHeaderProps) {
  return (
    <PageHeader
      eyebrow={`WORKSPACE · ${currentQuarterLabel()}`}
      title="Invoices"
      subtitle={computeSubtitle(invoices)}
      actions={
        <>
          <Button variant="outline" onClick={onExport} className="gap-2 rounded-full">
            <Download className="size-4" />
            Export
          </Button>
          <Button onClick={onNewInvoice} className="gap-2 rounded-full">
            <Plus className="size-4" />
            New invoice
          </Button>
        </>
      }
    />
  );
}
