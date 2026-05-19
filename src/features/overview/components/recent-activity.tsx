import { AlertCircle, Check, Plus, User } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { cn } from "@/lib/utils";
import { fmtMoney } from "@/features/invoices/utils/format";
import type { ActivityEvent, ActivityType } from "../types/overview";
import { relTime } from "../utils/relative-time";
import { OverviewCard } from "./overview-card";

interface RecentActivityProps {
  events: ActivityEvent[];
  onOpen: (id: string) => void;
}

type LucideIcon = ComponentType<SVGProps<SVGSVGElement>>;

const TYPE_META: Record<
  ActivityType,
  { verb: string; Icon: LucideIcon; dotClass: string }
> = {
  paid: {
    verb: "Payment received",
    Icon: Check,
    dotClass: "bg-status-paid-bg text-status-paid-fg",
  },
  created: {
    verb: "Invoice sent",
    Icon: Plus,
    dotClass: "bg-accent-soft text-accent-ink dark:text-primary",
  },
  overdue: {
    verb: "Invoice overdue",
    Icon: AlertCircle,
    dotClass: "bg-status-overdue-bg text-status-overdue-fg",
  },
  viewed: {
    verb: "Invoice viewed",
    Icon: User,
    dotClass: "bg-muted text-muted-foreground",
  },
};

export function RecentActivity({ events, onOpen }: RecentActivityProps) {
  if (events.length === 0) return null;
  return (
    <OverviewCard eyebrow="ACTIVITY" title="Recent">
      <ul className="flex flex-col gap-3.5">
        {events.map((e, i) => (
          <ActivityRow key={i} event={e} onOpen={onOpen} />
        ))}
      </ul>
    </OverviewCard>
  );
}

function ActivityRow({
  event,
  onOpen,
}: {
  event: ActivityEvent;
  onOpen: (id: string) => void;
}) {
  const meta = TYPE_META[event.type];
  const { Icon } = meta;
  return (
    <li className="grid grid-cols-[28px_1fr] items-start gap-3">
      <span
        className={cn(
          "mt-0.5 grid size-7 place-items-center rounded-full",
          meta.dotClass,
        )}
      >
        <Icon className="size-[11px]" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <button
          type="button"
          onClick={() => onOpen(event.invoice.id)}
          className="group flex flex-wrap items-baseline gap-1.5 text-left"
        >
          <span className="text-sm font-medium transition-colors group-hover:text-primary">
            {meta.verb}
          </span>
          <ActivityTarget event={event} />
          <span className="ml-auto text-[13px] font-medium tabular-nums">
            {fmtMoney(event.invoice.total)}
          </span>
        </button>
        <div className="font-mono text-[11px] tracking-wide text-ink-3">
          {relTime(event.date)}
        </div>
      </div>
    </li>
  );
}

function ActivityTarget({ event }: { event: ActivityEvent }) {
  const inv = event.invoice;
  if (event.type === "paid") {
    return (
      <span className="text-[13px] text-ink-2">
        from <strong className="font-medium text-foreground">{inv.clientName}</strong>{" "}
        · <span className="font-mono text-xs">#{inv.id}</span>
      </span>
    );
  }
  if (event.type === "created") {
    return (
      <span className="text-[13px] text-ink-2">
        <span className="font-mono text-xs">#{inv.id}</span> to{" "}
        <strong className="font-medium text-foreground">{inv.clientName}</strong>
      </span>
    );
  }
  if (event.type === "overdue") {
    return (
      <span className="text-[13px] text-ink-2">
        <span className="font-mono text-xs">#{inv.id}</span> ·{" "}
        <strong className="font-medium text-foreground">{inv.clientName}</strong>
      </span>
    );
  }
  return <span className="font-mono text-xs text-ink-2">#{inv.id}</span>;
}
