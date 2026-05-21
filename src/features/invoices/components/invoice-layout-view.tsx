import { InvoiceCards } from "./invoice-cards";
import { InvoiceCompact } from "./invoice-compact";
import { InvoiceTable } from "./invoice-table";
import type { Invoice } from "../types/invoice";
import type { InvoiceLayout } from "../types/layout";

interface InvoiceLayoutViewProps {
  items: Invoice[];
  layout: InvoiceLayout;
  onOpen: (id: string) => void;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleAll: () => void;
  allSelected: boolean;
  someSelected: boolean;
}

export function InvoiceLayoutView({
  items,
  layout,
  onOpen,
  selected,
  onToggleSelect,
  onToggleAll,
  allSelected,
  someSelected,
}: InvoiceLayoutViewProps) {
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
