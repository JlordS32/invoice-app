import { Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fmtMoney } from "../utils/format";
import { currentQuarterLabel } from "../utils/quarter";
import type { Invoice } from "../types/invoice";

interface PageHeaderProps {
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

export function PageHeader({ invoices, onNewInvoice, onExport }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
          WORKSPACE · {currentQuarterLabel()}
        </div>
        <h1 className="mt-2 text-[36px] font-medium leading-[1.05] tracking-tight">Invoices</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{computeSubtitle(invoices)}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onExport} className="gap-2 rounded-full">
          <Download className="size-4" />
          Export
        </Button>
        <Button onClick={onNewInvoice} className="gap-2 rounded-full">
          <Plus className="size-4" />
          New invoice
        </Button>
      </div>
    </div>
  );
}
