import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, ArchiveRestore, Trash2 } from "lucide-react";
import {
  ActiveArchivedTabs,
  type ArchiveBucket,
  BulkBar,
  Pagination,
} from "@/components/data-table";
import { useBulkSelection } from "@/lib/use-bulk-selection";
import { useLocalStorage } from "@/lib/use-local-storage";
import { useInvoices } from "@/features/invoices";
import { useClients } from "../api/use-clients";
import { ClientCompactList } from "../components/client-compact-row";
import { ClientFormDrawer } from "../components/client-form-drawer";
import { ClientGrid } from "../components/client-grid";
import { ClientListView } from "../components/client-list-row";
import { ClientsEmpty } from "../components/clients-empty";
import { ClientsFilters } from "../components/clients-filters";
import { ClientsPageHeader } from "../components/clients-page-header";
import { useClientsBulkActions } from "../hooks/use-clients-bulk-actions";
import { useClientStats } from "../hooks/use-client-stats";
import { ALL_REGIONS, useClientsFilters } from "../hooks/use-clients-filters";

const BUCKET_KEY = "ledger:clients:bucket";

export function ClientsPage() {
  const navigate = useNavigate();
  const [bucket, setBucket] = useLocalStorage<ArchiveBucket>(BUCKET_KEY, "active");

  const activeQuery = useClients({ archived: "false" });
  const archivedQuery = useClients({ archived: "true" });
  const current = bucket === "archived" ? archivedQuery : activeQuery;
  const clients = current.data ?? [];

  const { data: invoices = [] } = useInvoices();
  const statsMap = useClientStats(invoices);
  const filters = useClientsFilters({ clients, statsMap });
  const [drawerMode, setDrawerMode] = useState<"create" | null>(null);

  const openClient = (id: string) => navigate(`/clients/${id}`);
  const openInvoice = (id: string) => navigate(`/invoices/${id}`);

  const hasActiveFilters =
    filters.query.trim() !== "" || filters.region !== ALL_REGIONS;

  const {
    selected,
    toggleSelect,
    toggleAll,
    clearSelection,
    allSelected,
    someSelected,
  } = useBulkSelection(filters.filtered, (c) => c.id);

  const { handleBulkArchive, handleBulkUnarchive, handleBulkDelete } =
    useClientsBulkActions({ clearSelection });

  const ids = () => Array.from(selected);
  const archiveAction =
    bucket === "archived"
      ? {
          label: "Unarchive",
          icon: ArchiveRestore,
          variant: "default" as const,
          onClick: () => handleBulkUnarchive(ids()),
        }
      : {
          label: "Archive",
          icon: Archive,
          variant: "default" as const,
          onClick: () => handleBulkArchive(ids()),
        };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <ClientsPageHeader
        clients={filters.withStats}
        onAddClient={() => setDrawerMode("create")}
      />
      <ActiveArchivedTabs
        value={bucket}
        onChange={setBucket}
        activeCount={activeQuery.total}
        archivedCount={archivedQuery.total}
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

      {current.isLoading ? (
        <LoadingState />
      ) : filters.filtered.length === 0 ? (
        <ClientsEmpty filtered={hasActiveFilters} />
      ) : (
        <>
          {filters.layout === "list" ? (
            <ClientListView
              clients={filters.paged}
              onOpen={openClient}
              selected={selected}
              onToggleSelect={toggleSelect}
              onToggleAll={toggleAll}
              allSelected={allSelected}
              someSelected={someSelected}
            />
          ) : filters.layout === "compact" ? (
            <ClientCompactList
              clients={filters.paged}
              onOpen={openClient}
              selected={selected}
              onToggleSelect={toggleSelect}
            />
          ) : (
            <ClientGrid
              clients={filters.paged}
              selected={selected}
              onOpen={openClient}
              onOpenInvoice={openInvoice}
              onToggleSelect={toggleSelect}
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
        </>
      )}

      <ClientFormDrawer
        mode="create"
        open={drawerMode === "create"}
        onClose={() => setDrawerMode(null)}
      />
      <BulkBar
        count={selected.size}
        itemLabel="client"
        onClear={clearSelection}
        actions={[
          archiveAction,
          {
            label: "Delete",
            icon: Trash2,
            variant: "destructive",
            onClick: () => handleBulkDelete(ids()),
          },
        ]}
      />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
      Loading clients...
    </div>
  );
}
