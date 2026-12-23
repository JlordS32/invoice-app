import { ArrowDownWideNarrow, Grid3x3, List, MapPin, Rows3 } from "lucide-react";
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";
import {
  DropdownChip,
  LayoutSwitcher,
  SearchInput,
  type LayoutOption,
} from "@/components/data-table";
import type { ClientLayout, ClientSortId } from "../hooks/use-clients-filters";

const SORTS: { id: ClientSortId; label: string }[] = [
  { id: "invoiced", label: "Most invoiced" },
  { id: "outstanding", label: "Owes the most" },
  { id: "recent", label: "Latest invoice" },
  { id: "name", label: "Name A to Z" },
];

const LAYOUT_OPTIONS: LayoutOption<ClientLayout>[] = [
  { id: "cards", label: "Cards", icon: Grid3x3 },
  { id: "list", label: "List", icon: List },
  { id: "compact", label: "Compact", icon: Rows3 },
];

interface ClientsFiltersProps {
  query: string;
  onQueryChange: (v: string) => void;
  region: string;
  regions: string[];
  onRegionChange: (r: string) => void;
  sort: ClientSortId;
  onSortChange: (s: ClientSortId) => void;
  layout: ClientLayout;
  onLayoutChange: (l: ClientLayout) => void;
}

export function ClientsFilters(props: ClientsFiltersProps) {
  const {
    query,
    onQueryChange,
    region,
    regions,
    onRegionChange,
    sort,
    onSortChange,
    layout,
    onLayoutChange,
  } = props;
  const activeSort = SORTS.find((s) => s.id === sort) ?? SORTS[0];

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <SearchInput
        value={query}
        onChange={onQueryChange}
        placeholder="Search by name or email..."
      />
      <div className="ml-auto flex flex-wrap items-center gap-2">
        {regions.length > 2 && <DropdownChip icon={MapPin} label={region} ariaLabel={`Country: ${region}`}>
          {regions.map((r) => (
            <DropdownMenuCheckboxItem
              key={r}
              checked={r === region}
              onCheckedChange={() => onRegionChange(r)}
            >
              {r}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownChip>}
        <DropdownChip icon={ArrowDownWideNarrow} label={activeSort.label} ariaLabel={`Sort by: ${activeSort.label}`}>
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
