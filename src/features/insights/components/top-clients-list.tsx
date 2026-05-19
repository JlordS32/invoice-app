import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { fmtMoney, initials } from "@/features/invoices/utils/format";
import { ChartCard, ChartHead } from "./chart-card";
import type { TopClient } from "../hooks/use-insights-metrics";

interface TopClientsListProps {
  clients: TopClient[];
  max: number;
}

export function TopClientsList({ clients, max }: TopClientsListProps) {
  return (
    <ChartCard>
      <ChartHead
        eyebrow="TOP CLIENTS"
        right={
          <a href="#" className="text-[13px] font-medium text-primary hover:underline">
            View all
          </a>
        }
      />
      {clients.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">No billing activity yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {clients.map((client, idx) => (
            <ClientRow key={client.name} client={client} rank={idx + 1} max={max} />
          ))}
        </ul>
      )}
    </ChartCard>
  );
}

interface ClientRowProps {
  client: TopClient;
  rank: number;
  max: number;
}

function ClientRow({ client, rank, max }: ClientRowProps) {
  const pct = max > 0 ? (client.total / max) * 100 : 0;
  return (
    <li className="grid grid-cols-[28px_32px_minmax(0,1.3fr)_minmax(0,1.4fr)_auto] items-center gap-3">
      <span className="font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
        {String(rank).padStart(2, "0")}
      </span>
      <Avatar className="size-8">
        <AvatarFallback className="text-[11px] font-medium">
          {initials(client.name)}
        </AvatarFallback>
      </Avatar>
      <span className="truncate text-sm font-medium">{client.name}</span>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-right text-sm font-medium tabular-nums">
        {fmtMoney(client.total)}
      </span>
    </li>
  );
}
