import { ArrowRight, Check, Mail } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { daysUntil, fmtMoney, initials } from "@/features/invoices/utils/format";
import type { Invoice } from "@/features/invoices";
import { OVERDUE_LIST_LIMIT } from "../constants/overview";
import { OverviewCard } from "./overview-card";

interface AttentionListProps {
  overdueList: Invoice[];
  onOpen: (id: string) => void;
  onMarkPaid: (id: string) => void;
  onViewAll: () => void;
}

export function AttentionList({
  overdueList,
  onOpen,
  onMarkPaid,
  onViewAll,
}: AttentionListProps) {
  if (overdueList.length === 0) return <AllCaughtUp />;

  const count = overdueList.length;
  return (
    <OverviewCard
      eyebrow="NEEDS ATTENTION"
      title={`${count} overdue invoice${count === 1 ? "" : "s"}`}
      tone="danger"
      action={
        <Button
          variant="ghost"
          size="sm"
          onClick={onViewAll}
          className="h-[30px] gap-1.5 rounded-full px-3 text-[13px]"
        >
          View all
          <ArrowRight className="size-3.5" />
        </Button>
      }
    >
      <ul className="flex flex-col gap-3.5">
        {overdueList.slice(0, OVERDUE_LIST_LIMIT).map((inv) => (
          <OverdueItem
            key={inv.id}
            invoice={inv}
            onOpen={onOpen}
            onMarkPaid={onMarkPaid}
          />
        ))}
      </ul>
    </OverviewCard>
  );
}

function AllCaughtUp() {
  return (
    <section className="rounded-[14px] border border-status-paid/25 bg-status-paid-bg/40 px-[22px] py-5">
      <div className="flex items-center gap-4">
        <div className="grid size-11 place-items-center rounded-xl bg-status-paid-bg text-status-paid-fg">
          <Check className="size-5" />
        </div>
        <div>
          <h3 className="text-[18px] font-medium leading-tight tracking-[-0.015em]">
            All caught up
          </h3>
          <p className="mt-1 text-sm text-ink-3">
            No overdue invoices. Nice work.
          </p>
        </div>
      </div>
    </section>
  );
}

interface OverdueItemProps {
  invoice: Invoice;
  onOpen: (id: string) => void;
  onMarkPaid: (id: string) => void;
}

function OverdueItem({ invoice, onOpen, onMarkPaid }: OverdueItemProps) {
  const overBy = -daysUntil(invoice.paymentDue);
  return (
    <li className="overflow-hidden rounded-[10px] border border-hairline bg-surface-sunken">
      <button
        type="button"
        onClick={() => onOpen(invoice.id)}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-surface-hover"
      >
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback className="text-[12px] font-medium">
              {initials(invoice.clientName || "-")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="text-sm font-medium">{invoice.clientName}</div>
            <div className="truncate text-xs text-ink-3">
              <span className="font-mono">#{invoice.id}</span> ·{" "}
              {invoice.description || "-"}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="rounded-full bg-status-overdue-bg px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.04em] text-status-overdue-fg">
            {overBy}d overdue
          </span>
          <span className="text-[13px] font-medium tabular-nums">
            {fmtMoney(invoice.total)}
          </span>
        </div>
      </button>
      <div className="flex justify-end gap-1.5 px-2.5 pb-2.5">
        <Button
          variant="ghost"
          size="sm"
          className="h-[30px] gap-1.5 rounded-full px-3 text-[13px]"
        >
          <Mail className="size-3.5" />
          Send reminder
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onMarkPaid(invoice.id)}
          className="h-[30px] gap-1.5 rounded-full px-3 text-[13px]"
        >
          <Check className="size-3.5" />
          Mark paid
        </Button>
      </div>
    </li>
  );
}
