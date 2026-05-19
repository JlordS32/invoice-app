import { TrendingDown, TrendingUp } from "lucide-react";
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
  tone?: "danger" | "ok";
  mono?: boolean;
}

const buildKpis = (invoices: Invoice[]): KpiItem[] => {
  const totals = invoices.reduce(
    (a, i) => {
      a.total += i.total;
      if (i.status === "paid") a.paid += i.total;
      if (i.status === "pending") a.pending += i.total;
      if (i.status === "overdue") a.overdue += i.total;
      if (i.status === "draft") a.draft += 1;
      return a;
    },
    { total: 0, paid: 0, pending: 0, overdue: 0, draft: 0 },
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
      mono: true,
    },
  ];
};

export function InvoiceKpis({ invoices }: InvoiceKpisProps) {
  const items = buildKpis(invoices);
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((k) => (
        <KpiCard key={k.label} item={k} />
      ))}
    </div>
  );
}

function KpiCard({ item }: { item: KpiItem }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5 transition-colors",
        item.tone === "danger" && "border-status-overdue/30",
      )}
    >
      <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
        {item.label}
      </div>
      <div
        className={cn(
          "mt-3 text-3xl font-semibold tracking-tight text-foreground",
          item.mono && "font-mono",
          item.tone === "danger" && "text-status-overdue",
        )}
      >
        {item.value}
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        {item.delta != null && <DeltaBadge value={item.delta} />}
        <span>{item.sub}</span>
      </div>
    </div>
  );
}

function DeltaBadge({ value }: { value: number }) {
  const up = value >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
        up ? "bg-status-paid-bg text-status-paid" : "bg-status-overdue-bg text-status-overdue",
      )}
    >
      <Icon className="size-3" />
      {Math.abs(value)}%
    </span>
  );
}
