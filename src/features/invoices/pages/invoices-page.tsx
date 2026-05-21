import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Archive, ArchiveRestore, Trash2 } from "lucide-react";
import {
  ActiveArchivedTabs,
  BulkBar,
  Pagination,
} from "@/components/data-table";
import { useBulkSelection } from "@/lib/use-bulk-selection";
import { useBucketedItems } from "@/lib/use-bucketed-items";
import { useArchiveInvoice, useUnarchiveInvoice } from "../api/use-archive-invoice";
import { useDeleteInvoice } from "../api/use-delete-invoice";
import { useInvoices } from "../api/use-invoices";
import { EmptyState } from "../components/empty-state";
import { InvoiceFilters } from "../components/invoice-filters";
import { InvoiceFormDrawer } from "../components/invoice-form-drawer";
import { InvoiceKpis } from "../components/invoice-kpis";
import { InvoiceLayoutView } from "../components/invoice-layout-view";
import { InvoicePageHeader } from "../components/page-header";
import { useInvoiceFilters } from "../hooks/use-invoice-filters";
import { useLayout } from "../hooks/use-layout";
import { usePagination } from "../hooks/use-pagination";

const BUCKET_KEY = "ledger:invoices:bucket";

export function InvoicesPage() {
  const navigate = useNavigate();
  const { data: invoices = [], isLoading } = useInvoices();
  const { bucket, setBucket, bucketed, activeCount, archivedCount } =
    useBucketedItems(BUCKET_KEY, invoices);
  const filters = useInvoiceFilters({ invoices: bucketed });
  const { layout, setLayout } = useLayout("list");
  const filterSig = `${bucket}|${filters.query}|${filters.statuses.join(",")}|${filters.sort}|${filters.dateRange}`;
  const { page, setPage, pageSize, setPageSize, paginate } = usePagination(filterSig);
  const [creating, setCreating] = useState(false);
  const deleteMut = useDeleteInvoice();
  const archiveMut = useArchiveInvoice();
  const unarchiveMut = useUnarchiveInvoice();

  const pageItems = paginate(filters.filtered);
  const openDetail = (id: string) => navigate(`/invoices/${id}`);

  const {
    selected,
    toggleSelect,
    toggleAll,
    clearSelection,
    allSelected,
    someSelected,
  } = useBulkSelection(filters.filtered, (inv) => inv.id);

  const runBulk = async (
    verb: string,
    runner: (id: string) => Promise<unknown>,
  ) => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const noun = ids.length === 1 ? "invoice" : "invoices";
    if (!window.confirm(`${verb} ${ids.length} ${noun}?`)) return;
    // TODO: switch to POST /api/v1/invoices:batch<Op> { ids } once backend ships batch endpoints.
    await Promise.all(ids.map((id) => runner(id)));
    clearSelection();
  };

  const handleBulkArchive = () =>
    runBulk("Archive", (id) => archiveMut.mutateAsync(id));
  const handleBulkUnarchive = () =>
    runBulk("Unarchive", (id) => unarchiveMut.mutateAsync(id));
  const handleBulkDelete = () =>
    runBulk("Delete", (id) => deleteMut.mutateAsync(id));

  const archiveAction =
    bucket === "archived"
      ? {
          label: "Unarchive",
          icon: ArchiveRestore,
          variant: "default" as const,
          onClick: handleBulkUnarchive,
        }
      : {
          label: "Archive",
          icon: Archive,
          variant: "default" as const,
          onClick: handleBulkArchive,
        };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <InvoicePageHeader invoices={invoices} onNewInvoice={() => setCreating(true)} />
      <InvoiceKpis invoices={invoices} />
      <ActiveArchivedTabs
        value={bucket}
        onChange={setBucket}
        activeCount={activeCount}
        archivedCount={archivedCount}
      />
      <InvoiceFilters
        query={filters.query}
        onQueryChange={filters.setQuery}
        statuses={filters.statuses}
        onToggleStatus={filters.toggleStatus}
        sort={filters.sort}
        onSortChange={filters.setSort}
        dateRange={filters.dateRange}
        onDateRangeChange={filters.setDateRange}
        layout={layout}
        onLayoutChange={setLayout}
      />
      {isLoading ? (
        <LoadingState />
      ) : filters.filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <InvoiceLayoutView
            items={pageItems}
            layout={layout}
            onOpen={openDetail}
            selected={selected}
            onToggleSelect={toggleSelect}
            onToggleAll={toggleAll}
            allSelected={allSelected}
            someSelected={someSelected}
          />
          <Pagination
            total={filters.filtered.length}
            page={page}
            pageSize={pageSize}
            onPage={setPage}
            onPageSize={setPageSize}
            label="invoices"
          />
        </>
      )}
      <InvoiceFormDrawer
        mode="create"
        open={creating}
        onClose={() => setCreating(false)}
      />
      <BulkBar
        count={selected.size}
        itemLabel="invoice"
        onClear={clearSelection}
        actions={[
          archiveAction,
          {
            label: "Delete",
            icon: Trash2,
            variant: "destructive",
            onClick: handleBulkDelete,
          },
        ]}
      />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
      Loading invoices...
    </div>
  );
}
