import { API_BASE, type Page } from "@shared/contract";
import { ApiError, parseApiError } from "./api-error";

export const UNAUTHORIZED_EVENT = "invoice-app:unauthorized";
export const PAGE_LIMIT = 1000;

export type Query = Record<string, string | number | boolean | string[] | undefined>;

export const apiUrl = (path: string, query: Query = {}): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => search.append(key, v));
    else search.set(key, String(value));
  }
  const suffix = search.size > 0 ? `?${search}` : "";
  return `${API_BASE}${path}${suffix}`;
};

const offlineError = () =>
  new ApiError(
    {
      error: {
        code: "offline",
        message: "Network request failed",
        userMessage: "Invoice App is not answering.",
        hint: "Check that it is still running, then try again.",
        details: null,
      },
    },
    0,
  );

const request = async (url: string, init: RequestInit = {}): Promise<Response> => {
  const res = await fetch(url, { credentials: "same-origin", ...init }).catch(() => {
    throw offlineError();
  });
  if (res.ok) return res;
  const error = await parseApiError(res);
  if (error.code === "unauthorized") window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  throw error;
};

const withBody = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body ?? {}),
});

const readJson = async <T>(res: Response): Promise<T> =>
  res.status === 204 ? (undefined as T) : ((await res.json()) as T);

export const http = {
  get: async <T>(path: string, query?: Query) => readJson<T>(await request(apiUrl(path, query))),
  post: async <T>(path: string, body?: unknown) =>
    readJson<T>(await request(apiUrl(path), withBody("POST", body))),
  patch: async <T>(path: string, body: unknown) =>
    readJson<T>(await request(apiUrl(path), withBody("PATCH", body))),
  delete: async <T = void>(path: string) =>
    readJson<T>(await request(apiUrl(path), withBody("DELETE"))),
  upload: async (path: string, file: Blob) => {
    await request(apiUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/octet-stream" },
      body: file,
    });
  },
};

export const fetchAll = async <T>(path: string, query: Query = {}): Promise<T[]> => {
  const all: T[] = [];
  for (;;) {
    const page = await http.get<Page<T>>(path, { ...query, limit: PAGE_LIMIT, offset: all.length });
    all.push(...page.data);
    if (page.data.length === 0 || all.length >= page.total) return all;
  }
};
