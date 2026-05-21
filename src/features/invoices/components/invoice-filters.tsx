import { Calendar, Check, Grid3x3, List, ListFilter, Rows3 } from "lucide-react";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  DropdownChip,
  FilterToggleChip,
  LayoutSwitcher,
  SearchInput,
  type LayoutOption,
} from "@/components/data-table";
import { ALL_STATUSES, STATUS_META } from "../constants/status";
import type { InvoiceStatus } from "../types/invoice";
import type { InvoiceLayout } from "../types/layout";
import type { DateRange, SortId } from "../hooks/use-invoice-filters";

const DATE_RANGES: DateRange[] = ["All time", "Last 30 days", "This quarter", "This year"];

const SORTS: { id: SortId; label: string }[] = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "amount-desc", label: "Amount (high to low)" },
  { id: "amount-asc", label: "Amount (low to high)" },
  { id: "due", label: "Due date" },
];

const LAYOUT_OPTIONS: LayoutOption<InvoiceLayout>[] = [
  { id: "cards", label: "Cards", icon: Grid3x3 },
  { id: "list", label: "List", icon: List },
  { id: "compact", label: "Compact", icon: Rows3 },
];

interface InvoiceFiltersProps {
  query: string;
  onQueryChange: (v: string) => void;
  statuses: InvoiceStatus[];
  onToggleStatus: (s: InvoiceStatus) => void;
  sort: SortId;
  onSortChange: (s: SortId) => void;
  dateRange: DateRange;
  onDateRangeChange: (d: DateRange) => void;
  layout: InvoiceLayout;
  onLayoutChange: (l: InvoiceLayout) => void;
}

export function InvoiceFilters(props: InvoiceFiltersProps) {
  const {
    query,
    onQueryChange,
    statuses,
    onToggleStatus,
    sort,
    onSortChange,
    dateRange,
    onDateRangeChange,
    layout,
    onLayoutChange,
  } = props;
  const activeSort = SORTS.find((s) => s.id === sort)!;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <SearchInput
        value={query}
        onChange={onQueryChange}
        placeholder="Search invoice #, client, description..."
      />
      <div className="flex flex-wrap items-center gap-1.5">
        {ALL_STATUSES.map((s) => (
          <FilterToggleChip
            key={s}
            label={s}
            active={statuses.includes(s)}
            onToggle={() => onToggleStatus(s)}
            dotClass={STATUS_META[s].dotClass}
          />
        ))}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <DropdownChip icon={Calendar} label={dateRange}>
          {DATE_RANGES.map((r) => (
            <DropdownMenuItem key={r} onClick={() => onDateRangeChange(r)}>
              {r === dateRange ? <Check className="size-3.5" /> : <span className="size-3.5" />}
              {r}
            </DropdownMenuItem>
          ))}
        </DropdownChip>
        <DropdownChip icon={ListFilter} label={activeSort.label}>
          {SORTS.map((s) => (
            <DropdownMenuCheckboxItem
              key={s.id}
              checked={s.id === sort}
              onCheckedChange={() => onSortChange(s.id)}
            >
              {s.label}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownChip>
        <LayoutSwitcher value={layout} onChange={onLayoutChange} options={LAYOUT_OPTIONS} />
      </div>
    </div>
  );
}
