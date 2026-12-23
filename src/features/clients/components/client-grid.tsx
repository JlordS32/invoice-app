import { useMemo } from "react";
import type { ClientDto, Currency } from "@shared/contract";
import { useInvoices } from "@/features/invoices";
import { groupBy } from "@/lib/group-by";
import { ClientCard } from "./client-card";

const RECENT_PER_CLIENT = 2;

interface ClientGridProps {
  clients: ClientDto[];
  currency: Currency;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
}

export function ClientGrid({ clients, currency, selected, onToggleSelect }: ClientGridProps) {
  const { data: invoices } = useInvoices();
  const byClient = useMemo(
    () =>
      groupBy(
        (invoices ?? []).toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)),
        (invoice) => invoice.client.id,
      ),
    [invoices],
  );

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {clients.map((client) => (
        <ClientCard
          key={client.id}
          client={client}
          currency={currency}
          recent={(byClient.get(client.id) ?? []).slice(0, RECENT_PER_CLIENT)}
          selected={selected.has(client.id)}
          onToggleSelect={() => onToggleSelect(client.id)}
        />
      ))}
    </div>
  );
}
