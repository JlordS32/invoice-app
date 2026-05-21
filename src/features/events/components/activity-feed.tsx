import { AlertCircle, Check, Plus, Wallet } from "lucide-react";
import type { ComponentType, ReactNode, SVGProps } from "react";
import type { Invoice } from "@/features/invoices";
import { fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { EventDto, EventType } from "../types/event";
import { relTime } from "../utils/relative-time";

type LucideIcon = ComponentType<SVGProps<SVGSVGElement>>;

interface TypeMeta {
  verb: string;
  Icon: LucideIcon;
  dotClass: string;
}

const TYPE_META: Record<EventType, TypeMeta> = {
  invoice_sent: {
    verb: "Invoice sent",
    Icon: Plus,
    dotClass: "bg-accent-soft text-accent-ink dark:text-primary",
  },
  invoice_paid: {
    verb: "Invoice paid",
    Icon: Check,
    dotClass: "bg-status-paid-bg text-status-paid-fg",
  },
  payment_received: {
    verb: "Payment received",
    Icon: Wallet,
    dotClass: "bg-status-paid-bg text-status-paid-fg",
  },
  invoice_overdue: {
    verb: "Invoice overdue",
    Icon: AlertCircle,
    dotClass: "bg-status-overdue-bg text-status-overdue-fg",
  },
};

interface ActivityFeedProps {
  events: EventDto[];
  invoices?: Invoice[];
  onOpen?: (invoiceId: string) => void;
  empty?: ReactNode;
  limit?: number;
}

export function ActivityFeed({
  events,
  invoices,
  onOpen,
  empty,
  limit,
}: ActivityFeedProps) {
  const items = typeof limit === "number" ? events.slice(0, limit) : events;
  if (items.length === 0) return <>{empty ?? null}</>;
  const invoiceById = new Map((invoices ?? []).map((i) => [i.id, i]));
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((event) => (
        <ActivityRow
          key={event.id}
          event={event}
          invoice={event.invoiceId ? invoiceById.get(event.invoiceId) : undefined}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}

interface ActivityRowProps {
  event: EventDto;
  invoice: Invoice | undefined;
  onOpen?: (invoiceId: string) => void;
}

function ActivityRow({ event, invoice, onOpen }: ActivityRowProps) {
  const meta = TYPE_META[event.type];
  const { Icon } = meta;
  const amount = event.amount ?? invoice?.total ?? 0;
  const canOpen = Boolean(event.invoiceId && onOpen);
  const handleClick = () => {
    if (canOpen && event.invoiceId && onOpen) onOpen(event.invoiceId);
  };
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
          onClick={handleClick}
          disabled={!canOpen}
          className="group flex flex-wrap items-baseline gap-1.5 text-left disabled:cursor-default"
        >
          <span className="text-sm font-medium transition-colors group-enabled:group-hover:text-primary">
            {meta.verb}
          </span>
          <ActivityTarget event={event} invoice={invoice} />
          <span className="ml-auto text-[13px] font-medium tabular-nums">
            {fmtMoney(amount)}
          </span>
        </button>
        <div className="font-mono text-[11px] tracking-wide text-ink-3">
          {relTime(new Date(event.createdAt).toISOString())}
        </div>
      </div>
    </li>
  );
}

interface ActivityTargetProps {
  event: EventDto;
  invoice: Invoice | undefined;
}

function ActivityTarget({ event, invoice }: ActivityTargetProps) {
  const clientName = invoice?.clientName;
  const idLabel = event.invoiceId ? (
    <span className="font-mono text-xs">#{event.invoiceId}</span>
  ) : null;
  if (event.type === "payment_received" || event.type === "invoice_paid") {
    return (
      <span className="text-[13px] text-ink-2">
        {clientName && (
          <>
            from{" "}
            <strong className="font-medium text-foreground">{clientName}</strong>
            {" · "}
          </>
        )}
        {idLabel}
      </span>
    );
  }
  if (event.type === "invoice_sent") {
    return (
      <span className="text-[13px] text-ink-2">
        {idLabel}
        {clientName && (
          <>
            {" to "}
            <strong className="font-medium text-foreground">{clientName}</strong>
          </>
        )}
      </span>
    );
  }
  return (
    <span className="text-[13px] text-ink-2">
      {idLabel}
      {clientName && (
        <>
          {" · "}
          <strong className="font-medium text-foreground">{clientName}</strong>
        </>
      )}
    </span>
  );
}
