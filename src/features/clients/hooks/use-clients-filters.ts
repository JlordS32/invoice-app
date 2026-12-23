import { useMemo, useState } from "react";
import type { ClientDto } from "@shared/contract";
import { useLocalStorage } from "@/lib/use-local-storage";

export type ClientLayout = "cards" | "list" | "compact";
export type ClientSortId = "invoiced" | "outstanding" | "recent" | "name";

const LAYOUT_KEY = "invoice-app:clients:layout";
const ALL_REGIONS = "All countries";
const PAGE_SIZE_DEFAULT = 12;

const matches = (client: ClientDto, query: string) => {
  const haystack = [client.name, client.email, client.phone].filter(Boolean).join(" ").toLowerCase();
  return haystack.includes(query.trim().toLowerCase());
};

const SORTERS: Record<ClientSortId, (a: ClientDto, b: ClientDto) => number> = {
  invoiced: (a, b) => b.stats.invoiced - a.stats.invoiced,
  outstanding: (a, b) => b.stats.outstanding - a.stats.outstanding,
  recent: (a, b) => (b.stats.lastInvoiceAt ?? "").localeCompare(a.stats.lastInvoiceAt ?? ""),
  name: (a, b) => a.name.localeCompare(b.name),
};

export const useClientsFilters = (clients: ClientDto[]) => {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState(ALL_REGIONS);
  const [sort, setSort] = useState<ClientSortId>("name");
  const [layout, setLayout] = useLocalStorage<ClientLayout>(LAYOUT_KEY, "cards");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_DEFAULT);

  const regions = useMemo(
    () => [
      ALL_REGIONS,
      ...[...new Set(clients.flatMap((c) => c.address.country ?? []))].toSorted(),
    ],
    [clients],
  );

  const filtered = useMemo(
    () =>
      clients
        .filter((c) => matches(c, query))
        .filter((c) => region === ALL_REGIONS || c.address.country === region)
        .toSorted(SORTERS[sort]),
    [clients, query, region, sort],
  );

  const lastPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, lastPage);

  const fromFirstPage =
    <T>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  return {
    query,
    setQuery: fromFirstPage(setQuery),
    region,
    setRegion: fromFirstPage(setRegion),
    sort,
    setSort: fromFirstPage(setSort),
    layout,
    setLayout,
    page: safePage,
    setPage,
    pageSize,
    setPageSize: fromFirstPage(setPageSize),
    regions,
    filtered,
    paged: filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    exportQuery: query.trim() || undefined,
    hasCountryFilter: region !== ALL_REGIONS,
    active: query.trim() !== "" || region !== ALL_REGIONS,
    clear: () => {
      setQuery("");
      setRegion(ALL_REGIONS);
      setPage(1);
    },
  };
};
