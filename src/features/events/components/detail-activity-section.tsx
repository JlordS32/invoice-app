import type { Invoice } from "@/features/invoices";
import type { EventDto } from "../types/event";
import { ActivityFeed } from "./activity-feed";

interface DetailActivitySectionProps {
  events: EventDto[];
  invoices?: Invoice[];
  onOpen?: (id: string) => void;
  title?: string;
  eyebrow?: string;
}

export function DetailActivitySection({
  events,
  invoices,
  onOpen,
  title = "Activity",
  eyebrow = "TIMELINE",
}: DetailActivitySectionProps) {
  return (
    <section className="rounded-[14px] border border-border bg-card p-8 md:p-9">
      <header className="mb-5">
        <div className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink-3">
          {eyebrow}
        </div>
        <h3 className="mt-1 text-[18px] font-medium leading-tight tracking-[-0.015em]">
          {title}
        </h3>
      </header>
      <ActivityFeed
        events={events}
        invoices={invoices}
        onOpen={onOpen}
        empty={
          <p className="text-sm text-muted-foreground">No activity yet.</p>
        }
      />
    </section>
  );
}
