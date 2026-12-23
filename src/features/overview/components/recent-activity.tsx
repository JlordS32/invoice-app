import { SectionCard } from "@/components/cards/section-card";
import { ErrorState, Skeleton } from "@/components/data-table";
import { ActivityFeed, useEvents } from "@/features/events";
import { ACTIVITY_LIMIT } from "../constants/overview";

export function RecentActivity() {
  const { data, error, isPending, refetch } = useEvents({ limit: ACTIVITY_LIMIT });
  return (
    <SectionCard eyebrow="Activity" title="Recently">
      {data ? (
        <ActivityFeed events={data} />
      ) : isPending ? (
        <Skeleton className="h-40" />
      ) : (
        <ErrorState error={error} onRetry={refetch} />
      )}
    </SectionCard>
  );
}
