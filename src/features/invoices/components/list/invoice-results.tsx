import { useState } from "react";
import type { InvoiceSummary } from "@shared/contract";
import { Pagination } from "@/components/data-table";
import { useSelection } from "../../hooks/use-selection";
import { BulkActions } from "./bulk-actions";
import type { InvoiceLayout } from "./invoice-filter-bar";
import { InvoiceList } from "./invoice-list";
import { SelectionLine } from "./selection-line";

interface InvoiceResultsProps {
  layout: InvoiceLayout;
  found: InvoiceSummary[];
  isArchive: boolean;
  today: string | undefined;
  page: number;
  onPage: (page: number) => void;
}

const DEFAULT_PAGE_SIZE = 12;

export function InvoiceResults(props: InvoiceResultsProps) {
  const { layout, found, isArchive, today, onPage } = props;
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const page = Math.min(props.page, Math.max(1, Math.ceil(found.length / pageSize)));
  const shown = found.slice((page - 1) * pageSize, page * pageSize);
  const selection = useSelection(
    found.map((invoice) => invoice.id),
    shown.map((invoice) => invoice.id),
  );
  return (
    <>
      <SelectionLine
        selection={selection}
        pageCount={shown.length}
        totalCount={found.length}
        hasOwnCheckbox={layout !== "list"}
      />
      <InvoiceList layout={layout} invoices={shown} selection={selection} today={today} />
      <Pagination
        total={found.length}
        page={page}
        pageSize={pageSize}
        onPage={onPage}
        onPageSize={setPageSize}
        label="invoices"
      />
      <BulkActions
        selected={found.filter((invoice) => selection.selected.has(invoice.id))}
        isArchive={isArchive}
        onClear={selection.clear}
      />
    </>
  );
}
