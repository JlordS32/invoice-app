import { useSearchParams } from "react-router-dom";
import type { ClientDto } from "@shared/contract";
import {
  ActiveArchivedTabs,
  ErrorState,
  Pagination,
  Skeleton,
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
import { useClientsFilters, type ClientLayout } from "../hooks/use-clients-filters";

const BUCKET_KEY = "invoice-app:clients:bucket";
const idOf = (client: ClientDto) => client.id;

const NO_CLIENTS: ClientDto[] = [];

const useClientsBrowser = (clients: ClientDto[] = NO_CLIENTS) => {
  const [bucket, setBucket] = useLocalStorage<ArchiveBucket>(BUCKET_KEY, "active");
  const archived = clients.filter((client) => client.archived);
  const active = clients.filter((client) => !client.archived);
  const filters = useClientsFilters(bucket === "archived" ? archived : active);
  return { bucket, setBucket, filters, activeCount: active.length, archivedCount: archived.length };
};

type Browser = ReturnType<typeof useClientsBrowser>;

export function ClientsPage() {
  const [params, setParams] = useSearchParams();
  const clients = useClients();
  const settings = useSettings();
  const browser = useClientsBrowser(clients.data);
  const currency = settings.data?.business.currency;
  const adding = params.has("new");
  const setAdding = (open: boolean) => setParams(open ? { new: "1" } : {}, { replace: true });
  const failed = clients.isError ? clients : settings.isError ? settings : null;

  return (
    <PageFrame>
      <ClientsPageHeader
        clients={clients.data}
        currency={currency}
        bucket={browser.bucket}
        search={browser.filters.exportQuery}
        hasCountryFilter={browser.filters.hasCountryFilter}
        onAdd={() => setAdding(true)}
      />
      {clients.data && currency ? (
        <ClientsBrowser
          clients={clients.data}
          currency={currency}
          browser={browser}
          onAdd={() => setAdding(true)}
        />
      ) : failed ? (
        <ErrorState error={failed.error} onRetry={failed.refetch} />
      ) : (
        <ClientsSkeleton layout={browser.filters.layout} />
      )}
      <ClientFormDrawer open={adding} onClose={() => setAdding(false)} />
    </PageFrame>
  );
}

function ClientsSkeleton({ layout }: { layout: ClientLayout }) {
  const isCards = layout === "cards";
  return (
    <>
      <Skeleton className="h-10 w-52 rounded-full" />
      <Skeleton className="h-9 w-full max-w-xs rounded-full" />
      <SkeletonBlocks
        label="Loading clients"
        count={isCards ? 6 : 1}
        className={isCards ? "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3" : undefined}
        blockClassName={isCards ? "h-40" : "h-96"}
      />
    </>
  );
}

interface ClientsBrowserProps {
  clients: ClientDto[];
  currency: Parameters<typeof ClientGrid>[0]["currency"];
  browser: Browser;
  onAdd: () => void;
}

function ClientsBrowser({ clients, currency, browser, onAdd }: ClientsBrowserProps) {
  const { bucket, setBucket, filters, activeCount, archivedCount } = browser;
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
        activeCount={activeCount}
        archivedCount={archivedCount}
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
