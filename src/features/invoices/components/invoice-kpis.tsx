import { KpiRow, type KpiItem } from "@/components/data-table";
import { fmtMoney } from "../utils/format";
import type { Invoice } from "../types/invoice";

interface InvoiceKpisProps {
  invoices: Invoice[];
}

const buildKpis = (invoices: Invoice[]): KpiItem[] => {
  const totals = invoices.reduce(
    (a, i) => {
      if (i.status === "paid") a.paid += i.total;
      if (i.status === "pending") a.pending += i.total;
      if (i.status === "overdue") a.overdue += i.total;
      if (i.status === "draft") a.draft += 1;
      return a;
    },
    { paid: 0, pending: 0, overdue: 0, draft: 0 },
  );
  const overdueCount = invoices.filter((i) => i.status === "overdue").length;
  const pendingCount = invoices.filter((i) => i.status === "pending").length;
  const paidCount = invoices.filter((i) => i.status === "paid").length;

  return [
    {
      label: "OUTSTANDING",
      value: fmtMoney(totals.pending + totals.overdue),
      sub: `${pendingCount} pending · ${overdueCount} overdue`,
      delta: 12,
    },
    {
      label: "PAID THIS Q",
      value: fmtMoney(totals.paid),
      sub: `${paidCount} invoices settled`,
      delta: 18,
    },
    {
      label: "OVERDUE",
      value: fmtMoney(totals.overdue),
      sub: overdueCount === 0 ? "All caught up" : "Needs follow-up today",
      tone: totals.overdue > 0 ? "danger" : "ok",
    },
    {
      label: "DRAFTS",
      value: String(totals.draft).padStart(2, "0"),
      sub: totals.draft === 0 ? "Nothing in progress" : "Awaiting send",
      monoValue: true,
    },
  ];
};

export function InvoiceKpis({ invoices }: InvoiceKpisProps) {
  return <KpiRow items={buildKpis(invoices)} />;
}
