import { Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/data-table";
import { fmtMoney } from "@/features/invoices/utils/format";
import type { ClientWithStats } from "../types/client";

interface ClientsPageHeaderProps {
  clients: ClientWithStats[];
  onExport?: () => void;
  onAddClient?: () => void;
}

const buildSubtitle = (clients: ClientWithStats[]) => {
  const total = clients.length;
  const billed = clients.reduce((s, c) => s + c.stats.lifetimeValue, 0);
  const outstanding = clients.reduce((s, c) => s + c.stats.outstanding, 0);
  return `${total} clients · ${fmtMoney(billed)} billed lifetime · ${fmtMoney(outstanding)} outstanding.`;
};

export function ClientsPageHeader({ clients, onExport, onAddClient }: ClientsPageHeaderProps) {
  return (
    <PageHeader
      eyebrow="DIRECTORY"
      title="Clients"
      subtitle={buildSubtitle(clients)}
      actions={
        <>
          <Button variant="outline" onClick={onExport} className="gap-2 rounded-full">
            <Download className="size-4" />
            Export CSV
          </Button>
          <Button onClick={onAddClient} className="gap-2 rounded-full">
            <Plus className="size-4" />
            Add client
          </Button>
        </>
      }
    />
  );
}
