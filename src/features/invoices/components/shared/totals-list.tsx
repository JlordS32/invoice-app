import type { Currency } from "@shared/contract";
import { fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { InvoiceTotals } from "../../utils/money";

interface TotalsListProps {
  totals: InvoiceTotals;
  currency: Currency;
  discountPercent: number;
  taxRate: number;
  taxLabel: string;
  amountPaid?: number;
  amountDue?: number;
}

export function TotalsList(props: TotalsListProps) {
  const { totals, currency, discountPercent, taxRate, taxLabel, amountPaid = 0, amountDue } = props;
  const rows = [
    { label: "Subtotal", amount: totals.subtotal, show: discountPercent > 0 || taxRate > 0 },
    {
      label: `Discount (${discountPercent}%)`,
      amount: -totals.discountAmount,
      show: discountPercent > 0,
    },
    { label: `${taxLabel} (${taxRate}%)`, amount: totals.taxAmount, show: taxRate > 0 },
    { label: "Total", amount: totals.total, show: true, strong: true },
    { label: "Amount paid", amount: -amountPaid, show: amountPaid > 0 },
    {
      label: "Owed to you",
      amount: amountDue ?? 0,
      show: amountPaid > 0 && amountDue !== undefined,
      strong: true,
    },
  ].filter((row) => row.show);
  return (
    <dl className="flex w-full flex-col gap-2 text-sm">
      {rows.map((row) => (
        <div
          key={row.label}
          className={cn(
            "flex flex-wrap items-baseline justify-between gap-x-4",
            row.strong && "border-t border-border pt-2.5 text-base font-medium",
          )}
        >
          <dt className={cn(!row.strong && "text-ink-2")}>{row.label}</dt>
          <dd className="font-mono tabular-nums">
            {fmtMoney(row.amount, currency)}
            {row.strong && <span className="ml-1.5 text-xs text-muted-foreground">{currency}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
