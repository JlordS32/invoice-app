import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { fmtMoney, initials } from "@/features/invoices/utils/format";
import type { TopClient } from "../types/overview";
import { OverviewCard } from "./overview-card";

interface TopClientsProps {
  top: TopClient[];
  max: number;
  onAllClients: () => void;
}

export function TopClients({ top, max, onAllClients }: TopClientsProps) {
  if (top.length === 0) {
    return (
      <OverviewCard eyebrow="TOP CLIENTS · MTD" title="No billing yet this month">
        <p className="py-2 text-[13px] text-ink-3">
          Send some invoices and they'll show up here.
        </p>
      </OverviewCard>
    );
  }
  return (
    <OverviewCard
      eyebrow="TOP CLIENTS · MTD"
      title="By revenue"
      action={
        <button
          type="button"
          onClick={onAllClients}
          className="border-b border-primary/30 pb-px text-[13px] text-primary transition-colors hover:border-primary"
        >
          All clients
        </button>
      }
    >
      <ul className="flex flex-col gap-3">
        {top.map(([name, amt], i) => (
          <li
            key={name}
            className="grid grid-cols-[24px_32px_minmax(0,1fr)_auto] items-center gap-3"
          >
            <span className="font-mono text-[11px] font-medium text-ink-4">
              {String(i + 1).padStart(2, "0")}
            </span>
            <Avatar className="size-8">
              <AvatarFallback className="text-[11px] font-medium">
                {initials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-medium">{name}</div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-hairline">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${(amt / max) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-[13px] font-medium tabular-nums">
              {fmtMoney(amt)}
            </span>
          </li>
        ))}
      </ul>
    </OverviewCard>
  );
}
