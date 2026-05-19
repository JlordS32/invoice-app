export interface AgingBucketDef {
  id: "current" | "warning" | "followUp" | "escalate";
  label: string;
  meta: string;
  // upper bound (exclusive) of days overdue captured by this bucket. Infinity = catch-all.
  maxDaysOverdue: number;
  barClass: string;
}

export const AGING_BUCKETS: AgingBucketDef[] = [
  {
    id: "current",
    label: "Current",
    meta: "0-14 days",
    maxDaysOverdue: 15,
    barClass: "bg-status-paid",
  },
  {
    id: "warning",
    label: "15-30 days",
    meta: "Slightly past due",
    maxDaysOverdue: 31,
    barClass: "bg-primary",
  },
  {
    id: "followUp",
    label: "31-60 days",
    meta: "Follow up",
    maxDaysOverdue: 61,
    barClass: "bg-status-pending",
  },
  {
    id: "escalate",
    label: "60+ days",
    meta: "Escalate",
    maxDaysOverdue: Number.POSITIVE_INFINITY,
    barClass: "bg-status-overdue",
  },
];
