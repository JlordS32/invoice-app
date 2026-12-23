import { FilterToggleChip } from "@/components/data-table";
import { ALL_STATUSES, STATUS_META } from "../../constants/status";
import type { InvoiceFilters } from "../../hooks/use-invoice-filters";

export function StatusChips({ filters }: { filters: InvoiceFilters }) {
  return (
    <div role="group" aria-label="Status" className="flex flex-wrap items-center gap-1.5">
      {ALL_STATUSES.map((status) => (
        <FilterToggleChip
          key={status}
          label={STATUS_META[status].label}
          active={filters.filter.statuses.includes(status)}
          onToggle={() => filters.toggleStatus(status)}
          dotClass={STATUS_META[status].dotClass}
        />
      ))}
    </div>
  );
}
