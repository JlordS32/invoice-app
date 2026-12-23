import { useSearchParams } from "react-router-dom";
import type { InvoiceStatus } from "@shared/contract";
import type { ArchiveBucket } from "@/components/data-table";
import { ALL_STATUSES } from "../constants/status";
import { DATE_RANGES, SORTS } from "../constants/filters";
import type { DateRange, InvoiceFilter, SortId } from "../utils/filter-invoices";

type Changes = Record<string, string | string[] | null>;

const known = <T extends string>(options: readonly { id: T }[], value: string | null): T =>
  options.find((option) => option.id === value)?.id ?? options[0].id;

export const useInvoiceFilters = () => {
  const [params, setParams] = useSearchParams();

  const change = (changes: Changes, keepPage = false) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (!keepPage) next.delete("page");
        for (const [key, value] of Object.entries(changes)) {
          next.delete(key);
          if (Array.isArray(value)) value.forEach((entry) => next.append(key, entry));
          else if (value) next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );

  const statuses = ALL_STATUSES.filter((status) => params.getAll("status").includes(status));
  const filter: InvoiceFilter = {
    query: params.get("q") ?? "",
    statuses,
    sort: known(SORTS, params.get("sort")),
    range: known(DATE_RANGES, params.get("range")),
  };
  const bucket: ArchiveBucket = params.get("view") === "archived" ? "archived" : "active";

  return {
    filter,
    bucket,
    page: Math.max(1, Math.trunc(Number(params.get("page"))) || 1),
    isCreating: params.has("new"),
    newClientId: params.get("clientId") ?? undefined,
    isFiltering: Boolean(filter.query.trim()) || statuses.length > 0 || filter.range !== "all",
    setQuery: (q: string) => change({ q }),
    toggleStatus: (status: InvoiceStatus) =>
      change({
        status: statuses.includes(status)
          ? statuses.filter((other) => other !== status)
          : [...statuses, status],
      }),
    setSort: (sort: SortId) => change({ sort: sort === SORTS[0].id ? null : sort }),
    setRange: (range: DateRange) => change({ range: range === "all" ? null : range }),
    setBucket: (next: ArchiveBucket) => change({ view: next === "archived" ? next : null }),
    setPage: (page: number) => change({ page: page > 1 ? String(page) : null }, true),
    clear: () => change({ q: null, status: null, range: null }),
    clearAll: () => change({ status: null, range: null, view: null }),
    startCreating: () => change({ new: "1" }, true),
    stopCreating: () => change({ new: null, clientId: null }, true),
  };
};

export type InvoiceFilters = ReturnType<typeof useInvoiceFilters>;
