import type { ReactElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
import { vi } from "vitest";
import { API_BASE } from "@shared/contract";

type Reply = { status?: number; body?: unknown };
type Routes = Record<string, Reply>;

export interface ApiCall {
  route: string;
  body: Record<string, unknown>;
}

export const stubApi = (routes: Routes): ApiCall[] => {
  const calls: ApiCall[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit = {}) => {
    const path = url.slice(API_BASE.length).split("?")[0];
    const route = `${init.method ?? "GET"} ${path}`;
    calls.push({ route, body: init.body ? JSON.parse(String(init.body)) : {} });
    const { status = 200, body = null } = routes[route] ?? { status: 404 };
    return new Response(status === 204 ? null : JSON.stringify(body), { status });
  });
  return calls;
};

export const pageOf = <T,>(data: T[]) => ({ data, total: data.length, limit: 1000, offset: 0 });

export const renderAt = (element: ReactElement, path = "/", pattern = path) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(
    [
      { path: pattern, element },
      { path: "*", element: <p>Another page</p> },
    ],
    { initialEntries: [path] },
  );
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  );
  return router;
};
