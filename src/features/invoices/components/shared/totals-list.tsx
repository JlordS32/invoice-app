import { fmtMoney } from "@/lib/format";
import { totalSteps, type StepsInput } from "@/lib/total-steps";
import { cn } from "@/lib/utils";

interface TotalsListProps {
  invoice: StepsInput & { total: number };
  amountPaid?: number;
  amountDue?: number;
}

export function TotalsList({ invoice, amountPaid = 0, amountDue }: TotalsListProps) {
  const { currency } = invoice;
  const rows: { label: string; amount: number; strong?: boolean }[] = [
    ...totalSteps(invoice),
    { label: "Total", amount: invoice.total, strong: true },
    ...(amountPaid > 0 ? [{ label: "Amount paid", amount: -amountPaid }] : []),
    ...(amountPaid > 0 && amountDue !== undefined
      ? [{ label: "Owed to you", amount: amountDue, strong: true }]
      : []),
  ];
  return (
    <dl className="flex w-full flex-col gap-2 text-sm">
      {rows.map((row, index) => (
        <div
          key={index}
          className={cn(
            "flex flex-wrap items-baseline justify-between gap-x-4",
            row.strong && "border-t border-border pt-2.5 text-base font-medium",
          )}
        >
          <dt className={cn("wrap-anywhere", !row.strong && "text-ink-2")}>{row.label}</dt>
          <dd className="ml-auto font-mono tabular-nums">
            {fmtMoney(row.amount, currency)}
            {row.strong && <span className="ml-1.5 text-xs text-muted-foreground">{currency}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
