import { Plus } from "lucide-react";
import type { InvoiceSummary, SystemInfo } from "@shared/contract";
import {
  ActiveArchivedTabs,
  ErrorState,
  KpiSkeleton,
  PageHeader,
  Skeleton,
} from "@/components/data-table";
import { PageFrame } from "@/components/layout/page-frame";
import { Button } from "@/components/ui/button";
import { ExportButton, useSystem } from "@/features/system";
import { useLocalStorage } from "@/lib/use-local-storage";
import { useIsNarrow } from "@/lib/use-media";
import { useInvoices } from "../api/invoices";
import { InvoiceFormDrawer } from "../components/form/invoice-form-drawer";
import { EmptyInvoices } from "../components/list/empty-invoices";
import { InvoiceFilterBar, type InvoiceLayout } from "../components/list/invoice-filter-bar";
import { InvoiceKpis } from "../components/list/invoice-kpis";
import { InvoiceListSkeleton } from "../components/list/invoice-list-skeleton";
import { InvoiceResults } from "../components/list/invoice-results";
import { useInvoiceFilters, type InvoiceFilters } from "../hooks/use-invoice-filters";
import { countOf } from "../utils/count-of";
import { filterInvoices, toExportFilter } from "../utils/filter-invoices";

const LAYOUT_KEY = "invoice-app:invoices:layout";

export function InvoicesPage() {
  const { data: invoices, error, refetch } = useInvoices();
  const { data: system } = useSystem();
  const filters = useInvoiceFilters();
  const isEmpty = invoices?.length === 0;
  const archivedCount = invoices?.filter((invoice) => invoice.archived).length ?? 0;

  return (
    <PageFrame>
      <PageHeader
        title="Invoices"
        subtitle={
          isEmpty
            ? "Everything you bill, from draft to paid."
            : invoices && `${countOf(invoices.length, "invoice")} in total.`
        }
        actions={
          !isEmpty && (
            <>
              {invoices && (
                <ExportButton
                  kind="invoices"
                  filter={toExportFilter(
                    filters.filter,
                    system?.today,
                    filters.bucket === "archived",
                  )}
                  isFiltered={filters.isFiltering}
                  bucket={filters.bucket}
                  hasArchived={archivedCount > 0}
                />
              )}
              <Button onClick={filters.startCreating}>
                <Plus aria-hidden />
                New invoice
              </Button>
            </>
          )
        }
      />
      {!invoices && error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : isEmpty ? (
        <EmptyInvoices reason="none" onCreate={filters.startCreating} onClear={filters.clear} />
      ) : (
        <InvoiceBrowser
          invoices={invoices}
          archivedCount={archivedCount}
          system={system}
          filters={filters}
        />
      )}
      <InvoiceFormDrawer
        open={filters.isCreating}
        clientId={filters.newClientId}
        onClose={filters.stopCreating}
      />
    </PageFrame>
  );
}

interface InvoiceBrowserProps {
  invoices: InvoiceSummary[] | undefined;
  archivedCount: number;
  system: SystemInfo | undefined;
  filters: InvoiceFilters;
}

function InvoiceBrowser({ invoices, archivedCount, system, filters }: InvoiceBrowserProps) {
  const isNarrow = useIsNarrow();
  const [saved, setLayout] = useLocalStorage<InvoiceLayout>(LAYOUT_KEY, "list");
  const layout = isNarrow ? "cards" : saved;
  const isArchive = filters.bucket === "archived";
  const inBucket = (invoices ?? []).filter((invoice) => invoice.archived === isArchive);
  const found = filterInvoices(inBucket, filters.filter, system?.today);
  const tabs = invoices ? (
    <ActiveArchivedTabs
      value={filters.bucket}
      onChange={filters.setBucket}
      activeCount={invoices.length - archivedCount}
      archivedCount={archivedCount}
    />
  ) : (
    <Skeleton className="h-10 w-52 rounded-full" />
  );
  return (
    <>
      {invoices ? <InvoiceKpis /> : <KpiSkeleton label="Loading totals" isCompact />}
      {!isNarrow && tabs}
      <InvoiceFilterBar
        filters={filters}
        tabs={tabs}
        layout={isNarrow ? null : layout}
        onLayoutChange={setLayout}
      />
      {!invoices ? (
        <InvoiceListSkeleton layout={layout} />
      ) : found.length === 0 ? (
        <EmptyInvoices
          reason={filters.isFiltering ? "no-match" : isArchive ? "none-archived" : "none"}
          onCreate={filters.startCreating}
          onClear={filters.clear}
        />
      ) : (
        <InvoiceResults
          layout={layout}
          found={found}
          isArchive={isArchive}
          today={system?.today}
          page={filters.page}
          onPage={filters.setPage}
        />
      )}
    </>
  );
}
