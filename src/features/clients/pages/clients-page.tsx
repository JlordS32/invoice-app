import { useSearchParams } from "react-router-dom";
import type { ClientDto } from "@shared/contract";
import {
  ActiveArchivedTabs,
  ErrorState,
  Pagination,
  SkeletonBlocks,
  type ArchiveBucket,
} from "@/components/data-table";
import { PageFrame } from "@/components/layout/page-frame";
import { useSettings } from "@/features/settings";
import { useBulkSelection } from "@/lib/use-bulk-selection";
import { useLocalStorage } from "@/lib/use-local-storage";
import { useClients } from "../api/clients";
import { ClientFormDrawer } from "../components/client-form-drawer";
import { ClientGrid } from "../components/client-grid";
import { ClientTable } from "../components/client-table";
import { ClientsBulkBar } from "../components/clients-bulk-bar";
import { ClientsEmpty } from "../components/clients-empty";
import { ClientsFilters } from "../components/clients-filters";
import { ClientsPageHeader } from "../components/clients-page-header";
import { useClientsFilters } from "../hooks/use-clients-filters";

const BUCKET_KEY = "invoice-app:clients:bucket";
const idOf = (client: ClientDto) => client.id;

export function ClientsPage() {
  const [params, setParams] = useSearchParams();
  const clients = useClients();
  const settings = useSettings();
  const currency = settings.data?.business.currency;
  const adding = params.has("new");
  const setAdding = (open: boolean) => setParams(open ? { new: "1" } : {}, { replace: true });
  const failed = clients.isError ? clients : settings.isError ? settings : null;

  return (
    <PageFrame>
      <ClientsPageHeader
        clients={clients.data}
        currency={currency}
        onAdd={() => setAdding(true)}
      />
      {clients.data && currency ? (
        <ClientsBrowser clients={clients.data} currency={currency} onAdd={() => setAdding(true)} />
      ) : failed ? (
        <ErrorState error={failed.error} onRetry={failed.refetch} />
      ) : (
        <SkeletonBlocks
          label="Loading clients"
          count={6}
          className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
          blockClassName="h-32"
        />
      )}
      <ClientFormDrawer open={adding} onClose={() => setAdding(false)} />
    </PageFrame>
  );
}

interface ClientsBrowserProps {
  clients: ClientDto[];
  currency: Parameters<typeof ClientGrid>[0]["currency"];
  onAdd: () => void;
}

function ClientsBrowser({ clients, currency, onAdd }: ClientsBrowserProps) {
  const [bucket, setBucket] = useLocalStorage<ArchiveBucket>(BUCKET_KEY, "active");
  const archived = clients.filter((c) => c.archived);
  const active = clients.filter((c) => !c.archived);
  const shown = bucket === "archived" ? archived : active;
  const filters = useClientsFilters(shown);
  const selection = useBulkSelection(filters.filtered, idOf);

  if (clients.length === 0) return <ClientsEmpty reason="none" onAdd={onAdd} onClear={filters.clear} />;
  const emptyReason = filters.active ? "no-match" : bucket === "archived" ? "no-archived" : "none";
  const viewProps = {
    clients: filters.paged,
    currency,
    selected: selection.selected,
    onToggleSelect: selection.toggleSelect,
  };

  return (
    <>
      <ActiveArchivedTabs
        value={bucket}
        onChange={(next) => {
          selection.clearSelection();
          filters.clear();
          setBucket(next);
        }}
        activeCount={active.length}
        archivedCount={archived.length}
      />
      <ClientsFilters
        query={filters.query}
        onQueryChange={filters.setQuery}
        region={filters.region}
        regions={filters.regions}
        onRegionChange={filters.setRegion}
        sort={filters.sort}
        onSortChange={filters.setSort}
        layout={filters.layout}
        onLayoutChange={filters.setLayout}
      />
      {filters.filtered.length === 0 ? (
        <ClientsEmpty reason={emptyReason} onAdd={onAdd} onClear={filters.clear} />
      ) : filters.layout === "cards" ? (
        <ClientGrid {...viewProps} />
      ) : (
        <ClientTable
          {...viewProps}
          dense={filters.layout === "compact"}
          onToggleAll={selection.toggleAll}
          allSelected={selection.allSelected}
          someSelected={selection.someSelected}
        />
      )}
      <Pagination
        total={filters.filtered.length}
        page={filters.page}
        pageSize={filters.pageSize}
        onPage={filters.setPage}
        onPageSize={filters.setPageSize}
        label="clients"
      />
      <ClientsBulkBar selected={selection.selected} bucket={bucket} onClear={selection.clearSelection} />
    </>
  );
}
