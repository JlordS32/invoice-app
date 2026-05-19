import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInvoices } from "../api/use-invoices";
import { EmptyState } from "../components/empty-state";
import { InvoiceFilters } from "../components/invoice-filters";
import { InvoiceKpis } from "../components/invoice-kpis";
import { InvoiceTable } from "../components/invoice-table";
import { useInvoiceFilters } from "../hooks/use-invoice-filters";

export function InvoicesPage() {
  const { data: invoices = [], isLoading } = useInvoices();
  const filters = useInvoiceFilters({ invoices });

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-8 py-10">
      <PageHeader count={invoices.length} />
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

function PageHeader({ count }: { count: number }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
          WORKSPACE / INVOICES
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Invoices</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {count} total · review, send, and reconcile payments.
        </p>
      </div>
      <Button className="gap-2">
        <Plus className="size-4" />
        New invoice
      </Button>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="rounded-xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
      Loading invoices...
    </div>
  );
}
