import { useInvoices } from "../api/use-invoices";
import { EmptyState } from "../components/empty-state";
import { InvoiceFilters } from "../components/invoice-filters";
import { InvoiceKpis } from "../components/invoice-kpis";
import { InvoiceTable } from "../components/invoice-table";
import { PageHeader } from "../components/page-header";
import { useInvoiceFilters } from "../hooks/use-invoice-filters";

export function InvoicesPage() {
  const { data: invoices = [], isLoading } = useInvoices();
  const filters = useInvoiceFilters({ invoices });

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-8 py-10">
      <PageHeader invoices={invoices} />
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
      />
      {isLoading ? (
        <LoadingState />
      ) : filters.filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <InvoiceTable invoices={filters.filtered} />
      )}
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
