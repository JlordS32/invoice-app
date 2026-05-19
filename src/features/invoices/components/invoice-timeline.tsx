import { fmtDate } from "../utils/format";
import type { Invoice } from "../types/invoice";

interface InvoiceTimelineProps {
  invoice: Invoice;
}

interface TimelineEvent {
  date: string;
  text: string;
}

const buildEvents = (invoice: Invoice): TimelineEvent[] => {
  const issued = new Date(invoice.createdAt);
  const sent = new Date(issued.getTime() + 86_400_000);
  return [
    {
      date: fmtDate(invoice.paymentDue),
      text: `Payment due from ${invoice.clientName || "client"}.`,
    },
    {
      date: fmtDate(sent.toISOString()),
      text: `Invoice sent to ${invoice.clientEmail || "no recipient"}.`,
    },
    {
      date: fmtDate(invoice.createdAt),
      text: "Invoice issued and saved as draft.",
    },
  ];
};

export function InvoiceTimeline({ invoice }: InvoiceTimelineProps) {
  const events = buildEvents(invoice);
  return (
    <div className="rounded-[14px] border border-border bg-card p-7">
      <div className="mb-4 flex items-center justify-between">
        <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
          ACTIVITY
        </span>
        <span className="text-[13px] text-muted-foreground">Synced just now</span>
      </div>
      <ul className="flex flex-col gap-3.5">
        {events.map((e, i) => (
          <li
            key={i}
            className="grid grid-cols-[12px_140px_1fr] items-center gap-3 text-[13px] text-foreground/80"
          >
            <span className="size-2 rounded-full bg-primary" aria-hidden />
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {e.date}
            </span>
            <span>{e.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
