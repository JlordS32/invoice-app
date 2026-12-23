import type { InvoiceSummary } from "@shared/contract";
import type { Selection } from "../../hooks/use-selection";
import { InvoiceCards } from "./invoice-cards";
import { InvoiceCompact } from "./invoice-compact";
import type { InvoiceLayout } from "./invoice-filter-bar";
import { InvoiceTable } from "./invoice-table";

export interface InvoiceListProps {
  invoices: InvoiceSummary[];
  selection: Selection;
  today: string | undefined;
}

export function InvoiceList({ layout, ...props }: InvoiceListProps & { layout: InvoiceLayout }) {
  if (layout === "cards") return <InvoiceCards {...props} />;
  if (layout === "compact") return <InvoiceCompact {...props} />;
  return <InvoiceTable {...props} />;
}
