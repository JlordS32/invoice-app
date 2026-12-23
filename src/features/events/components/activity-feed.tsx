import { Link } from "react-router-dom";
import type { EventDto } from "@shared/contract";
import { useSettings } from "@/features/settings";
import { useSystem } from "@/features/system";
import { fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EVENT_META } from "../constants/event-meta";
import { eventTime } from "../utils/event-time";

interface ActivityFeedProps {
  events: EventDto[];
  about?: "invoice" | "client";
}

export function ActivityFeed({ events, about }: ActivityFeedProps) {
  if (events.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing has happened yet.</p>;
  }
  return (
    <ol className="flex flex-col gap-4">
      {events.map((event) => (
        <ActivityItem key={event.id} event={event} about={about} />
      ))}
    </ol>
  );
}

function ActivityItem({ event, about }: { event: EventDto; about: ActivityFeedProps["about"] }) {
  const { data: system } = useSystem();
  const { data: settings } = useSettings();
  const meta = EVENT_META[event.type];
  const Icon = meta.icon;
  const subject = about !== "invoice" && (event.invoiceNumber ?? (event.invoiceId ? "Draft" : null));
  return (
    <li className="grid grid-cols-[28px_minmax(0,1fr)] items-start gap-3">
      <span className={cn("grid size-7 place-items-center rounded-full", meta.tone)} aria-hidden>
        <Icon className="size-3.5" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <p className="min-w-0 text-sm [overflow-wrap:anywhere]">
            <span className="font-medium">{meta.label}</span>
            {subject && event.invoiceId && (
              <>
                {" "}
                <Link
                  to={`/invoices/${event.invoiceId}`}
                  className="font-mono text-xs text-primary underline-offset-4 hover:underline"
                >
                  {subject}
                </Link>
              </>
            )}
            {!about && event.clientName && <span className="text-ink-2"> for {event.clientName}</span>}
          </p>
          {event.amount !== null && settings && (
            <span className="text-[13px] font-medium tabular-nums">
              {fmtMoney(event.amount, settings.business.currency)}
            </span>
          )}
        </div>
        {event.message && (
          <p className="text-[13px] text-ink-2 [overflow-wrap:anywhere]">{event.message}</p>
        )}
        {system && (
          <time
            dateTime={new Date(event.createdAt).toISOString()}
            className="font-mono text-[11px] text-ink-3"
          >
            {eventTime(event.createdAt, system.today, system.timezone)}
          </time>
        )}
      </div>
    </li>
  );
}
