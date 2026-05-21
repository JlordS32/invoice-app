import type { ClientWithStats } from "../types/client";
import { ClientCard } from "./client-card";

interface ClientGridProps {
  clients: ClientWithStats[];
  selected: Set<string>;
  onOpen: (id: string) => void;
  onOpenInvoice: (id: string) => void;
  onToggleSelect: (id: string) => void;
}

export function ClientGrid({
  clients,
  selected,
  onOpen,
  onOpenInvoice,
  onToggleSelect,
}: ClientGridProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {clients.map((c) => (
        <ClientCard
          key={c.id}
          client={c}
          selected={selected.has(c.id)}
          onOpen={() => onOpen(c.id)}
          onToggleSelect={() => onToggleSelect(c.id)}
          onOpenInvoice={onOpenInvoice}
        />
      ))}
    </div>
  );
}
