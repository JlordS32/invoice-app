import { Calendar, Check, ChevronDown, ListFilter, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ALL_STATUSES, STATUS_META } from "../constants/status";
import type { InvoiceStatus } from "../types/invoice";
import type { DateRange, SortId } from "../hooks/use-invoice-filters";

const DATE_RANGES: DateRange[] = ["All time", "Last 30 days", "This quarter", "This year"];

const SORTS: { id: SortId; label: string }[] = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "amount-desc", label: "Amount (high to low)" },
  { id: "amount-asc", label: "Amount (low to high)" },
  { id: "due", label: "Due date" },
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
}

export function InvoiceFilters(props: InvoiceFiltersProps) {
  const { query, onQueryChange, statuses, onToggleStatus, sort, onSortChange, dateRange, onDateRangeChange } = props;
  const activeSort = SORTS.find((s) => s.id === sort)!;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={query} onChange={onQueryChange} />
        <div className="flex flex-wrap items-center gap-2">
          {ALL_STATUSES.map((s) => (
            <StatusChip key={s} status={s} on={statuses.includes(s)} onClick={() => onToggleStatus(s)} />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <DateRangeMenu value={dateRange} onChange={onDateRangeChange} />
        <SortMenu value={sort} label={activeSort.label} onChange={onSortChange} />
      </div>
    </div>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative min-w-[260px] flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search invoice #, client, description..."
        className="h-11 rounded-full pl-9 pr-9"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

function StatusChip({ status, on, onClick }: { status: InvoiceStatus; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium capitalize transition-colors",
        on
          ? "border-primary/40 bg-accent text-accent-foreground"
          : "border-border bg-card text-foreground hover:bg-muted",
      )}
    >
      <span className={cn("size-1.5 rounded-full", STATUS_META[status].dotClass)} aria-hidden />
      {status}
    </button>
  );
}

function DateRangeMenu({ value, onChange }: { value: DateRange; onChange: (d: DateRange) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-2 rounded-full">
          <Calendar className="size-3.5" />
          <span>{value}</span>
          <ChevronDown className="size-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {DATE_RANGES.map((r) => (
          <DropdownMenuItem key={r} onClick={() => onChange(r)}>
            {r === value ? <Check className="size-3.5" /> : <span className="size-3.5" />}
            {r}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SortMenu({
  value,
  label,
  onChange,
}: {
  value: SortId;
  label: string;
  onChange: (s: SortId) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-2 rounded-full">
          <ListFilter className="size-3.5" />
          <span>{label}</span>
          <ChevronDown className="size-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {SORTS.map((s) => (
          <DropdownMenuCheckboxItem
            key={s.id}
            checked={s.id === value}
            onCheckedChange={() => onChange(s.id)}
          >
            {s.label}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
