import { useState } from "react";
import { Download, Plus } from "lucide-react";
import {
  ActiveArchivedTabs,
  ErrorState,
  PageHeader,
  Pagination,
  SkeletonBlocks,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { exportUrl, useSystem } from "@/features/system";
import { quarterOf } from "@/lib/date";
import { useLocalStorage } from "@/lib/use-local-storage";
import { useInvoices } from "../api/invoices";
import { InvoiceFormDrawer } from "../components/form/invoice-form-drawer";
import { BulkActions } from "../components/list/bulk-actions";
import { EmptyInvoices } from "../components/list/empty-invoices";
import { InvoiceFilterBar, type InvoiceLayout } from "../components/list/invoice-filter-bar";
import { InvoiceKpis } from "../components/list/invoice-kpis";
import { InvoiceList } from "../components/list/invoice-list";
import { SelectionLine } from "../components/list/selection-line";
import { PageFrame } from "../components/shared/card";
import { useInvoiceFilters } from "../hooks/use-invoice-filters";
import { useIsNarrow } from "../hooks/use-is-narrow";
import { useSelection } from "../hooks/use-selection";
import { countOf } from "../utils/count-of";
import { filterInvoices } from "../utils/filter-invoices";

const LAYOUT_KEY = "invoice-app:invoices:layout";
const DEFAULT_PAGE_SIZE = 12;

export function InvoicesPage() {
  const { data: invoices, error, refetch } = useInvoices();
  const { data: system } = useSystem();
  const filters = useInvoiceFilters();
  const isNarrow = useIsNarrow();
  const [layout, setLayout] = useLocalStorage<InvoiceLayout>(LAYOUT_KEY, "list");
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const all = invoices ?? [];
  const isArchive = filters.bucket === "archived";
  const inBucket = all.filter((invoice) => invoice.archived === isArchive);
  const found = filterInvoices(inBucket, filters.filter, system?.today);
  const page = Math.min(filters.page, Math.max(1, Math.ceil(found.length / pageSize)));
  const shown = found.slice((page - 1) * pageSize, page * pageSize);
  const selection = useSelection(
    found.map((invoice) => invoice.id),
    shown.map((invoice) => invoice.id),
  );
  const archivedCount = all.filter((invoice) => invoice.archived).length;

  return (
    <PageFrame>
      <PageHeader
        eyebrow={system ? `Q${quarterOf(system.today)} ${system.today.slice(0, 4)}` : "Billing"}
        title="Invoices"
        subtitle={invoices ? `${countOf(invoices.length, "invoice")} in total.` : undefined}
        actions={
          <>
            <Button variant="outline" asChild>
              <a href={exportUrl("invoices")} download>
                <Download aria-hidden />
                Export CSV
              </a>
            </Button>
            <Button onClick={filters.startCreating}>
              <Plus aria-hidden />
              New invoice
            </Button>
          </>
        }
      />
      <InvoiceKpis />
      {invoices && (
        <ActiveArchivedTabs
          value={filters.bucket}
          onChange={filters.setBucket}
          activeCount={all.length - archivedCount}
          archivedCount={archivedCount}
        />
      )}
      <InvoiceFilterBar
        filters={filters}
        layout={isNarrow ? null : layout}
        onLayoutChange={setLayout}
      />
      {!invoices && error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : !invoices ? (
        <SkeletonBlocks
          label="Loading invoices"
          count={4}
          className="flex flex-col gap-3"
          blockClassName="h-8"
        />
      ) : found.length === 0 ? (
        <EmptyInvoices
          reason={filters.isFiltering ? "no-match" : isArchive ? "none-archived" : "none"}
          onCreate={filters.startCreating}
          onClear={filters.clear}
        />
      ) : (
        <>
          <SelectionLine
            selection={selection}
            pageCount={shown.length}
            totalCount={found.length}
          />
          <InvoiceList
            layout={isNarrow ? "cards" : layout}
            invoices={shown}
            selection={selection}
            today={system?.today}
          />
          <Pagination
            total={found.length}
            page={page}
            pageSize={pageSize}
            onPage={filters.setPage}
            onPageSize={setPageSize}
            label="invoices"
          />
        </>
      )}
      <BulkActions
        selected={found.filter((invoice) => selection.selected.has(invoice.id))}
        isArchive={isArchive}
        onClear={selection.clear}
      />
      <InvoiceFormDrawer
        open={filters.isCreating}
        clientId={filters.newClientId}
        onClose={filters.stopCreating}
      />
    </PageFrame>
  );
}
