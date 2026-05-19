import type { ClientWithStats } from "../types/client";
import { ClientCard } from "./client-card";

interface ClientGridProps {
  clients: ClientWithStats[];
  onOpen: (id: string) => void;
  onOpenInvoice: (id: string) => void;
}

export function ClientGrid({ clients, onOpen, onOpenInvoice }: ClientGridProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {clients.map((c) => (
        <ClientCard
          key={c.id}
          client={c}
          onOpen={() => onOpen(c.id)}
          onOpenInvoice={onOpenInvoice}
        />
      ))}
    </div>
  );
}
