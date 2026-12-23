import type { ReactNode } from "react";
import { Calendar, Grid3x3, List, ListFilter, Rows3 } from "lucide-react";
import {
  DropdownChip,
  LayoutSwitcher,
  SearchInput,
  type LayoutOption,
} from "@/components/data-table";
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";
import { useMedia } from "@/lib/use-media";
import { DATE_RANGES, SORTS } from "../../constants/filters";
import type { InvoiceFilters } from "../../hooks/use-invoice-filters";
import { FilterPopover } from "./filter-popover";
import { StatusChips } from "./status-chips";

export type InvoiceLayout = "cards" | "list" | "compact";

const LAYOUTS: LayoutOption<InvoiceLayout>[] = [
  { id: "cards", label: "Cards", icon: Grid3x3 },
  { id: "list", label: "List", icon: List },
  { id: "compact", label: "Compact", icon: Rows3 },
];

const ROOM_FOR_LONG_HINT = "(min-width: 1280px)";

interface InvoiceFilterBarProps {
  filters: InvoiceFilters;
  tabs: ReactNode;
  layout: InvoiceLayout | null;
  onLayoutChange: (layout: InvoiceLayout) => void;
}

export function InvoiceFilterBar({ filters, tabs, layout, onLayoutChange }: InvoiceFilterBarProps) {
  const { filter } = filters;
  const hasRoom = useMedia(ROOM_FOR_LONG_HINT);
  const search = {
    value: filter.query,
    onChange: filters.setQuery,
    label: "Search number, client, email or amount",
  };
  if (!layout)
    return (
      <div className="flex items-center gap-2">
        <SearchInput {...search} placeholder="Search" minWidth={0} />
        <FilterPopover filters={filters} tabs={tabs} />
      </div>
    );
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <SearchInput {...search} placeholder={hasRoom ? search.label : "Search invoices"} />
      <StatusChips filters={filters} />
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
        <LayoutSwitcher value={layout} onChange={onLayoutChange} options={LAYOUTS} />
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
