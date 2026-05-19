import { cn } from "@/lib/utils";
import { fmtMoney } from "../utils/format";
import type { Invoice } from "../types/invoice";

interface InvoiceKpisProps {
  invoices: Invoice[];
}

interface KpiItem {
  label: string;
  value: string;
  sub: string;
  delta?: number;
  tone?: "danger";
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
      tone: totals.overdue > 0 ? "danger" : undefined,
    },
    {
      label: "DRAFTS",
      value: String(totals.draft),
      sub: totals.draft === 0 ? "Nothing in progress" : "Awaiting send",
    },
  ];
};

export function InvoiceKpis({ invoices }: InvoiceKpisProps) {
  const items = buildKpis(invoices);
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((k) => (
        <KpiCard key={k.label} item={k} />
      ))}
    </div>
  );
}

function KpiCard({ item }: { item: KpiItem }) {
  return (
    <div className="relative rounded-2xl border border-border bg-card p-6">
      {item.delta != null && (
        <span className="absolute right-5 top-5 rounded-md bg-status-paid-bg px-2 py-0.5 font-mono text-[11px] font-medium text-status-paid">
          {item.delta >= 0 ? "+" : ""}
          {item.delta}%
        </span>
      )}
      <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
        {item.label}
      </div>
      <div
        className={cn(
          "mt-6 text-3xl font-semibold tracking-tight",
          item.tone === "danger" && "text-status-overdue",
        )}
      >
        {item.value}
      </div>
      <div className="mt-2 text-xs text-muted-foreground">{item.sub}</div>
    </div>
  );
}
