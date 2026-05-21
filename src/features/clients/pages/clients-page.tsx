import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Archive } from "lucide-react";
import { BulkBar, Pagination } from "@/components/data-table";
import { useInvoices } from "@/features/invoices";
import { useArchiveClient } from "../api/use-archive-client";
import { useClients } from "../api/use-clients";
import { ClientCompactList } from "../components/client-compact-row";
import { ClientFormDrawer } from "../components/client-form-drawer";
import { ClientGrid } from "../components/client-grid";
import { ClientListView } from "../components/client-list-row";
import { ClientsEmpty } from "../components/clients-empty";
import { ClientsFilters } from "../components/clients-filters";
import { ClientsPageHeader } from "../components/clients-page-header";
import { useClientStats } from "../hooks/use-client-stats";
import { ALL_REGIONS, useClientsFilters } from "../hooks/use-clients-filters";

export function ClientsPage() {
  const navigate = useNavigate();
  const { data: clients = [], isLoading } = useClients();
  const { data: invoices = [] } = useInvoices();
  const statsMap = useClientStats(invoices);
  const filters = useClientsFilters({ clients, statsMap });
  const [drawerMode, setDrawerMode] = useState<"create" | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const archiveMut = useArchiveClient();

  const openClient = (id: string) => navigate(`/clients/${id}`);
  const openInvoice = (id: string) => navigate(`/invoices/${id}`);

  const hasActiveFilters = filters.query.trim() !== "" || filters.region !== ALL_REGIONS;

  const filteredIds = useMemo(
    () => new Set(filters.filtered.map((c) => c.id)),
    [filters.filtered],
  );

  useEffect(() => {
    setSelected((prev) => {
      let mutated = false;
      const next = new Set<string>();
      prev.forEach((id) => {
        if (filteredIds.has(id)) next.add(id);
        else mutated = true;
      });
      return mutated ? next : prev;
    });
  }, [filteredIds]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearSelection = () => setSelected(new Set());

  const handleBulkArchive = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const noun = ids.length === 1 ? "client" : "clients";
    const confirmed = window.confirm(
      `Archive ${ids.length} ${noun}? This action cannot be undone.`,
    );
    if (!confirmed) return;
    await Promise.all(ids.map((id) => archiveMut.mutateAsync(id)));
    clearSelection();
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <ClientsPageHeader
        clients={filters.withStats}
        onAddClient={() => setDrawerMode("create")}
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

      {isLoading ? (
        <LoadingState />
      ) : filters.filtered.length === 0 ? (
        <ClientsEmpty filtered={hasActiveFilters} />
      ) : (
        <>
          {filters.layout === "list" ? (
            <ClientListView clients={filters.paged} onOpen={openClient} />
          ) : filters.layout === "compact" ? (
            <ClientCompactList clients={filters.paged} onOpen={openClient} />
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
          {
            label: "Archive",
            icon: Archive,
            variant: "default",
            onClick: handleBulkArchive,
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
