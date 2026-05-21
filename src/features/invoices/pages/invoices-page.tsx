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
import { useInvoices } from "../api/use-invoices";
import { EmptyState } from "../components/empty-state";
import { InvoiceFilters } from "../components/invoice-filters";
import { InvoiceFormDrawer } from "../components/invoice-form-drawer";
import { InvoiceKpis } from "../components/invoice-kpis";
import { InvoiceLayoutView } from "../components/invoice-layout-view";
import { InvoicePageHeader } from "../components/page-header";
import { useInvoiceFilters } from "../hooks/use-invoice-filters";
import { useInvoicesBulkActions } from "../hooks/use-invoices-bulk-actions";
import { useLayout } from "../hooks/use-layout";
import { usePagination } from "../hooks/use-pagination";

const BUCKET_KEY = "ledger:invoices:bucket";

export function InvoicesPage() {
  const navigate = useNavigate();
  const [bucket, setBucket] = useLocalStorage<ArchiveBucket>(BUCKET_KEY, "active");

  const activeQuery = useInvoices({ archived: "false" });
  const archivedQuery = useInvoices({ archived: "true" });
  const current = bucket === "archived" ? archivedQuery : activeQuery;
  const invoices = current.data ?? [];
  const allInvoices = [...(activeQuery.data ?? []), ...(archivedQuery.data ?? [])];

  const filters = useInvoiceFilters({ invoices });
  const { layout, setLayout } = useLayout("list");
  const filterSig = `${bucket}|${filters.query}|${filters.statuses.join(",")}|${filters.sort}|${filters.dateRange}`;
  const { page, setPage, pageSize, setPageSize, paginate } = usePagination(filterSig);
  const [creating, setCreating] = useState(false);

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

  const { handleBulkArchive, handleBulkUnarchive, handleBulkDelete } =
    useInvoicesBulkActions({ clearSelection });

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
      <InvoicePageHeader invoices={allInvoices} onNewInvoice={() => setCreating(true)} />
      <InvoiceKpis invoices={allInvoices} />
      <ActiveArchivedTabs
        value={bucket}
        onChange={setBucket}
        activeCount={activeQuery.total}
        archivedCount={archivedQuery.total}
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
      {current.isLoading ? (
        <LoadingState />
      ) : filters.filtered.length === 0 ? (
        <EmptyState onCreate={() => setCreating(true)} />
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
      Loading invoices...
    </div>
  );
}
