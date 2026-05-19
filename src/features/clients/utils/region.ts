import type { Client } from "../types/client";

export const formatRegion = (city: string, country: string) => {
  const parts = [city, country].filter(Boolean);
  return parts.length === 0 ? "-" : parts.join(", ");
};

export const uniqueRegions = (clients: Client[]) => {
  const set = new Set<string>();
  clients.forEach((c) => c.address.country && set.add(c.address.country));
  return Array.from(set).sort();
};
