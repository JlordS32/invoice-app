import { fmtDateShort, fmtMoney } from "@/features/invoices/utils/format";
import type { UpcomingItem } from "../types/overview";
import { OverviewCard } from "./overview-card";

interface UpcomingListProps {
  upcoming: UpcomingItem[];
  onOpen: (id: string) => void;
  onAllInvoices: () => void;
}

const daysLabel = (days: number): string => {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days}d`;
};

export function UpcomingList({
  upcoming,
  onOpen,
  onAllInvoices,
}: UpcomingListProps) {
  return (
    <OverviewCard
      eyebrow="COMING UP · NEXT 14 DAYS"
      title="Due soon"
      action={
        <button
          type="button"
          onClick={onAllInvoices}
          className="border-b border-primary/30 pb-px text-[13px] text-primary transition-colors hover:border-primary"
        >
          All invoices
        </button>
      }
    >
      {upcoming.length === 0 ? (
        <p className="py-2 text-[13px] text-ink-3">
          No invoices due in the next two weeks.
        </p>
      ) : (
        <ul className="divide-y divide-hairline">
          {upcoming.map(({ invoice, days }) => (
            <li key={invoice.id}>
              <button
                type="button"
                onClick={() => onOpen(invoice.id)}
                className="grid w-full grid-cols-[100px_1fr_auto] items-center gap-3.5 py-3 text-left transition-colors hover:bg-surface-sunken hover:px-1.5 hover:rounded-lg"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold tracking-[0.02em] text-accent-ink dark:text-primary">
                    {daysLabel(days)}
                  </span>
                  <span className="font-mono text-[11px] text-ink-3">
                    {fmtDateShort(invoice.paymentDue)}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium">{invoice.clientName}</div>
                  <div className="truncate text-xs text-ink-3">
                    <span className="font-mono">#{invoice.id}</span> ·{" "}
                    {invoice.description}
                  </div>
                </div>
                <span className="text-sm font-medium tabular-nums">
                  {fmtMoney(invoice.total)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </OverviewCard>
  );
}
