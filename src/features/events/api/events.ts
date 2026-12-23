import { useQuery } from "@tanstack/react-query";
import type { EventDto, Page } from "@shared/contract";
import { http } from "@/lib/http";
import { keys } from "@/lib/query-keys";

const EVENTS_LIMIT = 20;

export const useEvents = (
  params: { invoiceId?: string; clientId?: string; limit?: number } = {},
) => {
  const query = { limit: EVENTS_LIMIT, ...params };
  return useQuery({
    queryKey: [...keys.events, query],
    queryFn: async () => (await http.get<Page<EventDto>>("/events", query)).data,
  });
};
