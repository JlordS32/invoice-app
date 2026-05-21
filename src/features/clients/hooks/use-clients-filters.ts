import { useEffect, useMemo, useState } from "react";
import { useLocalStorage } from "@/lib/use-local-storage";
import type { Client, ClientStats, ClientWithStats } from "../types/client";
import { getStatsFor } from "./use-client-stats";

export type ClientLayout = "cards" | "list" | "compact";

const LAYOUT_STORAGE_KEY = "ledger:clients:layout";
export type ClientSortId = "lifetime" | "outstanding" | "recent" | "name";
export const ALL_REGIONS = "All regions";

interface UseClientsFiltersOpts {
  clients: Client[];
  statsMap: Map<string, ClientStats>;
}

const PAGE_SIZE_DEFAULT = 6;

const matchesQuery = (c: ClientWithStats, q: string) => {
  if (!q) return true;
  const needle = q.toLowerCase();
  return (
    c.name.toLowerCase().includes(needle) ||
    c.email.toLowerCase().includes(needle)
  );
};

const sortFns: Record<ClientSortId, (a: ClientWithStats, b: ClientWithStats) => number> = {
  lifetime: (a, b) => b.stats.lifetimeValue - a.stats.lifetimeValue,
  outstanding: (a, b) => b.stats.outstanding - a.stats.outstanding,
  recent: (a, b) => (b.stats.lastInvoiceAt || "").localeCompare(a.stats.lastInvoiceAt || ""),
  name: (a, b) => a.name.localeCompare(b.name),
};

export const useClientsFilters = ({ clients, statsMap }: UseClientsFiltersOpts) => {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<string>(ALL_REGIONS);
  const [sort, setSort] = useState<ClientSortId>("lifetime");
  const [layout, setLayout] = useLocalStorage<ClientLayout>(LAYOUT_STORAGE_KEY, "cards");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_DEFAULT);

  const withStats = useMemo<ClientWithStats[]>(
    () => clients.map((c) => ({ ...c, stats: getStatsFor(statsMap, c.id, c.name) })),
    [clients, statsMap],
  );

  const regions = useMemo(() => {
    const set = new Set<string>();
    withStats.forEach((c) => c.address.country && set.add(c.address.country));
    return [ALL_REGIONS, ...Array.from(set).sort()];
  }, [withStats]);

  const filtered = useMemo(() => {
    return withStats
      .filter((c) => matchesQuery(c, query))
      .filter((c) => region === ALL_REGIONS || c.address.country === region)
      .sort(sortFns[sort]);
  }, [withStats, query, region, sort]);

  useEffect(() => {
    setPage(1);
  }, [query, region, sort]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const updatePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  return {
    query,
    setQuery,
    region,
    setRegion,
    sort,
    setSort,
    layout,
    setLayout,
    page,
    setPage,
    pageSize,
    setPageSize: updatePageSize,
    regions,
    filtered,
    paged,
    withStats,
  };
};
