import { useQuery } from "@tanstack/react-query";
import { parseApiError } from "@/lib/api-error";
import type { EventDto, EventType } from "../types/event";

const EVENTS_FETCH_LIMIT = 20;

interface EventListResponse {
  data: EventDto[];
  total: number;
  limit: number;
  offset: number;
}

interface UseEventsParams {
  invoiceId?: string;
  clientId?: string;
  type?: EventType;
  limit?: number;
}

const buildEventsUrl = (params?: UseEventsParams) => {
  const search = new URLSearchParams();
  search.set("limit", String(params?.limit ?? EVENTS_FETCH_LIMIT));
  if (params?.type) search.set("type", params.type);
  return `/api/v1/events?${search.toString()}`;
};

const fetchEvents = async (params?: UseEventsParams): Promise<EventDto[]> => {
  const res = await fetch(buildEventsUrl(params));
  if (!res.ok) throw await parseApiError(res);
  const json = (await res.json()) as EventListResponse;
  // TODO: switch to server-side filter once backend extends GET /events with
  // ?invoiceId / ?clientId query params (see docs/api.md proposal).
  return json.data.filter((event) => {
    if (params?.invoiceId && event.invoiceId !== params.invoiceId) return false;
    if (params?.clientId && event.clientId !== params.clientId) return false;
    return true;
  });
};

export const eventsKeys = {
  all: ["events"] as const,
  list: () => [...eventsKeys.all, "list"] as const,
};

export const useEvents = (params?: UseEventsParams) =>
  useQuery({
    queryKey: [...eventsKeys.list(), params ?? {}],
    queryFn: () => fetchEvents(params),
    staleTime: 30_000,
  });
