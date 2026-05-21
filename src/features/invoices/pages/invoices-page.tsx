import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { BulkBar, Pagination } from "@/components/data-table";
import { useBulkSelection } from "@/lib/use-bulk-selection";
import { useDeleteInvoice } from "../api/use-delete-invoice";
import { useInvoices } from "../api/use-invoices";
import { EmptyState } from "../components/empty-state";
import { InvoiceCards } from "../components/invoice-cards";
import { InvoiceCompact } from "../components/invoice-compact";
import { InvoiceFilters } from "../components/invoice-filters";
import { InvoiceFormDrawer } from "../components/invoice-form-drawer";
import { InvoiceKpis } from "../components/invoice-kpis";
import { InvoicePageHeader } from "../components/page-header";
import { InvoiceTable } from "../components/invoice-table";
import { useInvoiceFilters } from "../hooks/use-invoice-filters";
import { useLayout } from "../hooks/use-layout";
import { usePagination } from "../hooks/use-pagination";
import type { Invoice } from "../types/invoice";
import type { InvoiceLayout } from "../types/layout";

export function InvoicesPage() {
  const navigate = useNavigate();
  const { data: invoices = [], isLoading } = useInvoices();
  const filters = useInvoiceFilters({ invoices });
  const { layout, setLayout } = useLayout("list");
  const filterSig = `${filters.query}|${filters.statuses.join(",")}|${filters.sort}|${filters.dateRange}`;
  const { page, setPage, pageSize, setPageSize, paginate } = usePagination(filterSig);
  const [creating, setCreating] = useState(false);
  const deleteMut = useDeleteInvoice();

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

  const handleBulkDelete = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const noun = ids.length === 1 ? "invoice" : "invoices";
    const confirmed = window.confirm(
      `Delete ${ids.length} ${noun}? This action cannot be undone.`,
    );
    if (!confirmed) return;
    await Promise.all(ids.map((id) => deleteMut.mutateAsync(id)));
    clearSelection();
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      <InvoicePageHeader invoices={invoices} onNewInvoice={() => setCreating(true)} />
      <InvoiceKpis invoices={invoices} />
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
          <LayoutView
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

interface LayoutViewProps {
  items: Invoice[];
  layout: InvoiceLayout;
  onOpen: (id: string) => void;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  allSelected: boolean;
  someSelected: boolean;
}

function LayoutView({
  items,
  layout,
  onOpen,
  selected,
  onToggleSelect,
  onToggleAll,
  allSelected,
  someSelected,
}: LayoutViewProps) {
  if (layout === "cards")
    return (
      <InvoiceCards
        invoices={items}
        onOpen={onOpen}
        selected={selected}
        onToggleSelect={onToggleSelect}
      />
    );
  if (layout === "compact")
    return (
      <InvoiceCompact
        invoices={items}
        onOpen={onOpen}
        selected={selected}
        onToggleSelect={onToggleSelect}
      />
    );
  return (
    <InvoiceTable
      invoices={items}
      onOpen={onOpen}
      selected={selected}
      onToggleSelect={onToggleSelect}
      onToggleAll={onToggleAll}
      allSelected={allSelected}
      someSelected={someSelected}
    />
  );
}

function LoadingState() {
  return (
    <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
      Loading invoices...
    </div>
  );
}
