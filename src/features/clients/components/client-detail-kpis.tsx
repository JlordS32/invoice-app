import type { ClientStats, Currency } from "@shared/contract";
import { KpiRow } from "@/components/data-table";
import { fmtDate, fmtMoney } from "@/lib/format";

export function ClientDetailKpis({ stats, currency }: { stats: ClientStats; currency: Currency }) {
  const owes = stats.outstanding > 0;
  return (
    <KpiRow
      items={[
        {
          label: "Invoiced",
          value: fmtMoney(stats.invoiced, currency),
          sub: "All time",
        },
        {
          label: "Collected",
          value: fmtMoney(stats.collected, currency),
          sub: "All time",
        },
        {
          label: "Owed to you",
          value: fmtMoney(stats.outstanding, currency),
          sub: owes ? "Waiting for payment" : "Nothing to pay",
        },
        {
          label: "Invoices",
          value: String(stats.invoiceCount),
          sub: stats.lastInvoiceAt ? `Latest ${fmtDate(stats.lastInvoiceAt)}` : "None yet",
        },
      ]}
    />
  );
}
