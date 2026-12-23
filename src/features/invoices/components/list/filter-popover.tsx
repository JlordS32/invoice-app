import type { ReactNode } from "react";
import { ListFilter } from "lucide-react";
import { SelectField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DATE_RANGES, SORTS } from "../../constants/filters";
import type { InvoiceFilters } from "../../hooks/use-invoice-filters";
import { StatusChips } from "./status-chips";

const toOptions = <T extends string>(choices: readonly { id: T; label: string }[]) =>
  choices.map(({ id, label }) => ({ value: id, label }));

const RANGE_OPTIONS = toOptions(DATE_RANGES);
const SORT_OPTIONS = toOptions(SORTS);

interface FilterPopoverProps {
  filters: InvoiceFilters;
  tabs: ReactNode;
}

export function FilterPopover({ filters, tabs }: FilterPopoverProps) {
  const { filter } = filters;
  const choices = [filter.range !== "all", filters.bucket === "archived"];
  const count = filter.statuses.length + choices.filter(Boolean).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="shrink-0 rounded-full">
          <ListFilter aria-hidden />
          Filter
          {count > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground tabular-nums">
              {count}
              <span className="sr-only"> on</span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        aria-label="Filter invoices"
        className="w-[min(340px,calc(100vw-32px))] gap-4 p-4"
      >
        {tabs}
        <StatusChips filters={filters} />
        <SelectField
          label="Date range"
          options={RANGE_OPTIONS}
          value={filter.range}
          onChange={filters.setRange}
        />
        <SelectField
          label="Sort by"
          options={SORT_OPTIONS}
          value={filter.sort}
          onChange={filters.setSort}
        />
        {count > 0 && (
          <Button variant="outline" onClick={filters.clearAll}>
            Clear filters
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
