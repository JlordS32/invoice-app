import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { expect, it, vi } from "vitest";
import {
  clientFixture,
  fakeApi,
  invoiceFixture,
  pageOf,
  settingsFixture,
  systemFixture,
} from "@/lib/test-fixtures";
import { routes } from "./router";

const PAGE_LOAD = { timeout: 5000 };

interface Workspace {
  system?: Partial<typeof systemFixture>;
  session?: { required: boolean; signedIn: boolean };
}

const open = (path: string, { system, session }: Workspace = {}) => {
  const requests = fakeApi(({ path: url }) => {
    if (url === "/auth/session") return { body: session ?? { required: false, signedIn: true } };
    if (url === "/system") return { body: { ...systemFixture, ...system } };
    if (url === "/settings") return { body: settingsFixture };
    if (url === "/clients") return { body: pageOf([clientFixture]) };
    if (url === "/invoices") return { body: pageOf([invoiceFixture]) };
    if (url === "/auth/login") return { body: { required: true, signedIn: true } };
    return undefined;
  });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { requests, router };
};

it("shows the real business and owner in the menu", async () => {
  open("/clients");
  const menu = await screen.findByRole("complementary", { name: "Menu" }, PAGE_LOAD);
  await within(menu).findByText("Lind Studio");
  expect(within(menu).getByText("Rosa Lind")).toBeTruthy();
  expect(within(menu).getByRole("link", { name: "Repeat invoices" })).toBeTruthy();
  await waitFor(() => expect(document.title).toContain("Clients"));
});

it("shows a page for unknown addresses", async () => {
  open("/nothing-here");
  expect(await screen.findByRole("heading", { level: 1, name: "There is no page here" })).toBeTruthy();
});

it("says so when the numbers cannot be loaded, and offers a retry", async () => {
  open("/");
  expect(await screen.findByRole("button", { name: /try again|retry/i }, PAGE_LOAD)).toBeTruthy();
});

it("asks for the password when one is needed", async () => {
  const { requests } = open("/", { session: { required: true, signedIn: false } });
  await userEvent.type(await screen.findByLabelText(/password/i), "correct horse");
  await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
  await waitFor(() =>
    expect(requests).toContainEqual({
      method: "POST",
      path: "/auth/login",
      body: { password: "correct horse" },
    }),
  );
});

it("welcomes a new workspace instead of showing the menu", async () => {
  open("/", { system: { setupComplete: false, empty: true } });
  expect(await screen.findByRole("button", { name: /Set up my business/ })).toBeTruthy();
  expect(screen.queryByRole("complementary", { name: "Menu" })).toBeNull();
});

it("opens search from the keyboard and goes to the result", async () => {
  const { router } = open("/nothing-here");
  await screen.findByRole("heading", { level: 1, name: "There is no page here" });
  await userEvent.keyboard("{Control>}k{/Control}");
  const input = await screen.findByRole("combobox", { name: "Search" });
  await userEvent.type(input, "zoe");
  await screen.findByRole("option", { name: /hello@zoe.test/ });
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await waitFor(() => expect(router.state.location.pathname).toBe("/clients/c1"));
});

it("opens the first match once the lists arrive when Enter came early", async () => {
  const { router } = open("/nothing-here");
  await screen.findByRole("heading", { level: 1, name: "There is no page here" });
  const answer = window.fetch;
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    await held;
    return answer(url, init);
  });
  await userEvent.keyboard("{Control>}k{/Control}");
  await userEvent.type(await screen.findByRole("combobox", { name: "Search" }), "INV-0006{Enter}");
  expect(router.state.location.pathname).toBe("/nothing-here");
  release();
  await waitFor(() => expect(router.state.location.pathname).toBe("/invoices/i1"));
});

it("leaves shortcut letters alone while typing", async () => {
  const { router } = open("/clients");
  const search = await screen.findByRole("searchbox", {}, PAGE_LOAD);
  await userEvent.type(search, "n?");
  expect(router.state.location.search).toBe("");
  expect(screen.queryByRole("dialog")).toBeNull();
});
