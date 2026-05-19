import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fmtMoney } from "@/features/invoices/utils/format";
import { buildGreeting, currentMonthLabel } from "../utils/greeting";

interface GreetingHeaderProps {
  userName?: string;
  collectedThisMonth: number;
  monthDelta: number | null;
  onClients: () => void;
  onNewInvoice: () => void;
}

export function GreetingHeader({
  userName = "Olivia",
  collectedThisMonth,
  monthDelta,
  onClients,
  onNewInvoice,
}: GreetingHeaderProps) {
  const greeting = buildGreeting(new Date().getHours());
  const monthLabel = currentMonthLabel().toUpperCase();
  const hasCollection = collectedThisMonth > 0;

  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="min-w-0">
        <div className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink-3">
          OVERVIEW · {monthLabel}
        </div>
        <h1 className="mt-2 text-[42px] font-medium leading-[1.05] tracking-[-0.025em]">
          {greeting} <span className="text-primary">{userName}</span>
        </h1>
        <p className="mt-1.5 text-sm text-ink-3">
          {hasCollection ? (
            <CollectionSummary amount={collectedThisMonth} delta={monthDelta} />
          ) : (
            <>No payments collected yet this month. Time to send some invoices.</>
          )}
        </p>
      </div>
      <div className="flex items-center gap-2.5">
        <Button
          variant="outline"
          onClick={onClients}
          className="h-[38px] gap-2 rounded-full px-[18px]"
        >
          <Users className="size-4" />
          Clients
        </Button>
        <Button
          onClick={onNewInvoice}
          className="h-[38px] gap-2 rounded-full px-[18px]"
        >
          <Plus className="size-4" />
          New invoice
        </Button>
      </div>
    </div>
  );
}

function CollectionSummary({
  amount,
  delta,
}: {
  amount: number;
  delta: number | null;
}) {
  const up = delta != null && delta >= 0;
  return (
    <>
      You've collected{" "}
      <span className="font-medium tabular-nums text-foreground">
        {fmtMoney(amount)}
      </span>{" "}
      this month
      {delta !== null && (
        <>
          {" · "}
          <span
            className={cn(
              "font-medium",
              up ? "text-status-paid-fg" : "text-status-overdue-fg",
            )}
          >
            {up ? "▲" : "▼"} {Math.abs(delta)}%
          </span>{" "}
          vs. last month
        </>
      )}
      .
    </>
  );
}
