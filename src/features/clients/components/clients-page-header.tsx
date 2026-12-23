import { Download, Plus } from "lucide-react";
import type { ClientDto, Currency } from "@shared/contract";
import { PageHeader } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { exportUrl } from "@/features/system";
import { fmtMoney } from "@/lib/format";

interface ClientsPageHeaderProps {
  clients: ClientDto[] | undefined;
  currency: Currency | undefined;
  onAdd: () => void;
}

const buildSubtitle = (clients: ClientDto[], currency: Currency) => {
  const owed = clients.reduce((sum, c) => sum + c.stats.outstanding, 0);
  const count = `${clients.length} ${clients.length === 1 ? "client" : "clients"}`;
  return owed > 0 ? `${count}, owing you ${fmtMoney(owed, currency)}.` : `${count}. Nobody owes you anything.`;
};

export function ClientsPageHeader({ clients, currency, onAdd }: ClientsPageHeaderProps) {
  const hasClients = clients !== undefined && clients.length > 0;
  return (
    <PageHeader
      eyebrow="Directory"
      title="Clients"
      subtitle={hasClients && currency ? buildSubtitle(clients, currency) : "The people you invoice."}
      actions={
        <>
          {hasClients && (
            <Button variant="outline" asChild>
              <a href={exportUrl("clients")} download>
                <Download aria-hidden />
                Export CSV
              </a>
            </Button>
          )}
          <Button onClick={onAdd}>
            <Plus aria-hidden />
            Add client
          </Button>
        </>
      }
    />
  );
}
