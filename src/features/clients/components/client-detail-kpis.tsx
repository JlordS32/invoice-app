import { fmtMoney } from "@/features/invoices/utils/format";
import { cn } from "@/lib/utils";
import type { ClientStats } from "../types/client";

const PERCENT_BASE = 100;

interface ClientDetailKpisProps {
  stats: ClientStats;
}

export function ClientDetailKpis({ stats }: ClientDetailKpisProps) {
  const avgInvoice = stats.invoiceCount > 0 ? stats.lifetimeValue / stats.invoiceCount : 0;
  const collectionRate =
    stats.lifetimeValue > 0
      ? Math.round((stats.collected / stats.lifetimeValue) * PERCENT_BASE)
      : 0;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        label="LIFETIME"
        value={fmtMoney(stats.lifetimeValue)}
        hint={`${stats.invoiceCount} invoice${stats.invoiceCount === 1 ? "" : "s"}`}
      />
      <KpiCard
        label="OUTSTANDING"
        value={fmtMoney(stats.outstanding)}
        hint={stats.outstanding > 0 ? "Awaiting payment" : "All settled"}
        danger={stats.outstanding > 0}
      />
      <KpiCard
        label="AVG. INVOICE"
        value={stats.invoiceCount > 0 ? fmtMoney(avgInvoice) : "-"}
        hint={`${stats.paidCount} paid`}
      />
      <KpiCard
        label="COLLECTION RATE"
        value={stats.lifetimeValue > 0 ? `${collectionRate}%` : "-"}
        hint={`${fmtMoney(stats.collected)} collected`}
      />
    </div>
  );
}

interface KpiCardProps {
  label: string;
  value: string;
  hint: string;
  danger?: boolean;
}

function KpiCard({ label, value, hint, danger }: KpiCardProps) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5">
      <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
        {label}
      </span>
      <span
        className={cn(
          "text-[26px] font-medium leading-none tracking-tight tabular-nums",
          danger && "text-status-overdue",
        )}
      >
        {value}
      </span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </div>
  );
}
