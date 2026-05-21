import { ActivityFeed, type EventDto } from "@/features/events";
import type { Invoice } from "@/features/invoices";
import { OverviewCard } from "./overview-card";

interface RecentActivityProps {
  events: EventDto[];
  invoices: Invoice[];
  onOpen: (id: string) => void;
}

export function RecentActivity({ events, invoices, onOpen }: RecentActivityProps) {
  if (events.length === 0) return null;
  return (
    <OverviewCard eyebrow="ACTIVITY" title="Recent">
      <ActivityFeed events={events} invoices={invoices} onOpen={onOpen} />
    </OverviewCard>
  );
}
