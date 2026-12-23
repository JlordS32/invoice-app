import { Plus } from "lucide-react";
import type { ClientDto, Currency } from "@shared/contract";
import { PageHeader, type ArchiveBucket } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { ExportButton } from "@/features/system";
import { fmtMoney } from "@/lib/format";

interface ClientsPageHeaderProps {
  clients: ClientDto[] | undefined;
  currency: Currency | undefined;
  bucket: ArchiveBucket;
  search: string | undefined;
  hasCountryFilter: boolean;
  onAdd: () => void;
}

const buildSubtitle = (clients: ClientDto[], currency: Currency) => {
  const owed = clients.reduce((sum, c) => sum + c.stats.outstanding, 0);
  const count = `${clients.length} ${clients.length === 1 ? "client" : "clients"}`;
  return owed > 0 ? `${count}, owing you ${fmtMoney(owed, currency)}.` : `${count}. Nobody owes you anything.`;
};

export function ClientsPageHeader(props: ClientsPageHeaderProps) {
  const { clients, currency, bucket, search, hasCountryFilter, onAdd } = props;
  const hasClients = clients !== undefined && clients.length > 0;
  return (
    <PageHeader
      title="Clients"
      subtitle={hasClients && currency ? buildSubtitle(clients, currency) : "The people you invoice."}
      actions={
        <>
          {hasClients && (
            <ExportButton
              kind="clients"
              filter={{ q: search, archived: bucket === "archived" }}
              isFiltered={search !== undefined}
              bucket={bucket}
              hasArchived={clients.some((client) => client.archived)}
              note={hasCountryFilter ? "every country" : undefined}
            />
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
