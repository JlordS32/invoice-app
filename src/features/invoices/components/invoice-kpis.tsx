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
  monoValue?: boolean;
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
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {buildKpis(invoices).map((k) => (
        <KpiCard key={k.label} item={k} />
      ))}
    </div>
  );
}

function KpiCard({ item }: { item: KpiItem }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 rounded-[14px] border border-border bg-card px-5 py-[18px]",
        item.tone === "danger" && "border-status-overdue/30 bg-status-overdue-bg/40",
      )}
    >
      <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
        {item.label}
      </div>
      <div
        className={cn(
          "mt-1 text-[26px] font-medium leading-none tracking-tight tabular-nums",
          item.monoValue && "font-mono text-[30px]",
          item.tone === "danger" && "text-status-overdue",
        )}
      >
        {item.value}
      </div>
      <div className="mt-0.5 flex items-baseline gap-2 text-xs">
        {item.delta != null && <Delta value={item.delta} />}
        <span
          className={cn(
            "text-muted-foreground",
            item.tone === "ok" && "text-status-paid",
          )}
        >
          {item.sub}
        </span>
      </div>
    </div>
  );
}

function Delta({ value }: { value: number }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "font-mono text-[11px] font-medium tracking-wide",
        up ? "text-status-paid" : "text-status-overdue",
      )}
    >
      {up ? "▲" : "▼"} {Math.abs(value)}%
    </span>
  );
}
