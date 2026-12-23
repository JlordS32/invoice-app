import { Link } from "react-router-dom";
import type { Currency, ReportSummary } from "@shared/contract";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { fmtMoney, initials } from "@/lib/format";

interface TopClientsProps {
  clients: ReportSummary["topClients"];
  currency: Currency;
}

const FULL = 100;

export function TopClients({ clients, currency }: TopClientsProps) {
  const highest = Math.max(1, ...clients.map((c) => c.invoiced));
  if (clients.length === 0) {
    return (
      <p className="py-2 text-sm text-muted-foreground">
        Clients show up here once you have sent them an invoice.
      </p>
    );
  }
  return (
    <ol className="flex flex-col gap-1">
      {clients.map((client) => (
        <li key={client.id}>
          <Link
            to={`/clients/${client.id}`}
            className="-mx-2 grid grid-cols-[32px_minmax(0,1fr)] items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface-hover"
          >
            <Avatar aria-hidden className="size-8">
              <AvatarFallback className="bg-surface-hover text-[11px] font-medium text-ink-2">
                {initials(client.name)}
              </AvatarFallback>
            </Avatar>
            <span className="min-w-0">
              <span className="flex items-baseline justify-between gap-3 text-[13px] font-medium">
                <span className="truncate">{client.name}</span>
                <span className="tabular-nums">{fmtMoney(client.invoiced, currency)}</span>
              </span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface-hover">
                <span
                  className="block h-full rounded-full bg-primary"
                  style={{ width: `${(client.invoiced / highest) * FULL}%` }}
                />
              </span>
              {client.outstanding > 0 && (
                <span className="mt-1 block text-xs text-muted-foreground">
                  Owes {fmtMoney(client.outstanding, currency)}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
