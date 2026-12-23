import { Calendar, Grid3x3, List, ListFilter, Rows3 } from "lucide-react";
import {
  DropdownChip,
  FilterToggleChip,
  LayoutSwitcher,
  SearchInput,
  type LayoutOption,
} from "@/components/data-table";
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";
import { DATE_RANGES, SORTS } from "../../constants/filters";
import { ALL_STATUSES, STATUS_META } from "../../constants/status";
import type { InvoiceFilters } from "../../hooks/use-invoice-filters";

export type InvoiceLayout = "cards" | "list" | "compact";

const LAYOUTS: LayoutOption<InvoiceLayout>[] = [
  { id: "cards", label: "Cards", icon: Grid3x3 },
  { id: "list", label: "List", icon: List },
  { id: "compact", label: "Compact", icon: Rows3 },
];

interface InvoiceFilterBarProps {
  filters: InvoiceFilters;
  layout: InvoiceLayout | null;
  onLayoutChange: (layout: InvoiceLayout) => void;
}

export function InvoiceFilterBar({ filters, layout, onLayoutChange }: InvoiceFilterBarProps) {
  const { filter } = filters;
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <SearchInput
        value={filter.query}
        onChange={filters.setQuery}
        placeholder="Search number, client, email or amount"
      />
      <div role="group" aria-label="Status" className="flex flex-wrap items-center gap-1.5">
        {ALL_STATUSES.map((status) => (
          <FilterToggleChip
            key={status}
            label={STATUS_META[status].label}
            active={filter.statuses.includes(status)}
            onToggle={() => filters.toggleStatus(status)}
            dotClass={STATUS_META[status].dotClass}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 md:ml-auto">
        <ChoiceChip
          icon={Calendar}
          name="Date range"
          options={DATE_RANGES}
          value={filter.range}
          onChange={filters.setRange}
        />
        <ChoiceChip
          icon={ListFilter}
          name="Sort by"
          options={SORTS}
          value={filter.sort}
          onChange={filters.setSort}
        />
        {layout && <LayoutSwitcher value={layout} onChange={onLayoutChange} options={LAYOUTS} />}
      </div>
    </div>
  );
}

interface ChoiceChipProps<T extends string> {
  icon: typeof Calendar;
  name: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

function ChoiceChip<T extends string>({ icon, name, options, value, onChange }: ChoiceChipProps<T>) {
  const label = options.find((option) => option.id === value)?.label;
  return (
    <DropdownChip icon={icon} label={label} ariaLabel={`${name}: ${label}`}>
      {options.map((option) => (
        <DropdownMenuCheckboxItem
          key={option.id}
          checked={option.id === value}
          onCheckedChange={() => onChange(option.id)}
        >
          {option.label}
        </DropdownMenuCheckboxItem>
      ))}
    </DropdownChip>
  );
}
