import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { clientFixture, fakeApi, pageOf, settingsFixture } from "@/lib/test-fixtures";
import { ClientFormDrawer } from "./client-form-drawer";

type Reply = { status?: number; body?: unknown };

const api = (saved: Reply = {}) => {
  const requests = fakeApi(({ method, path }) => {
    if (method !== "GET") return saved;
    return { body: path === "/settings" ? settingsFixture : pageOf([clientFixture]) };
  });
  return () => requests.filter(({ method }) => method !== "GET");
};

const show = (props: Partial<Parameters<typeof ClientFormDrawer>[0]> = {}) => {
  const onClose = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ClientFormDrawer open onClose={onClose} {...props} />
    </QueryClientProvider>,
  );
  return onClose;
};

it("adds a client with only a name and sends null for blanks", async () => {
  const saves = api({ status: 201, body: clientFixture });
  const onClose = show();
  await userEvent.type(screen.getByLabelText(/^name/i), " Zoë Bakery ");
  await userEvent.click(screen.getByRole("button", { name: "Add client" }));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(saves()[0]).toMatchObject({
    method: "POST",
    path: "/clients",
    body: { name: "Zoë Bakery", email: null, phone: null, address: { city: null } },
  });
});

it("asks for a name before sending anything", async () => {
  const saves = api();
  show();
  await userEvent.click(screen.getByRole("button", { name: "Add client" }));
  expect(screen.getByText("Enter a name")).toBeTruthy();
  expect(saves()).toEqual([]);
});

it("shows a server problem at its field and keeps the form open", async () => {
  api({
    status: 400,
    body: {
      error: {
        code: "validation_error",
        message: "Invalid",
        details: { issues: [{ path: "address.city", code: "too_big", message: "City is too long" }] },
      },
    },
  });
  const onClose = show({ client: clientFixture });
  await userEvent.type(screen.getByRole("textbox", { name: /city/i }), "Hobart");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
  const city = await screen.findByRole("textbox", { name: /city/i, description: "City is too long" });
  expect(city.getAttribute("aria-invalid")).toBe("true");
  expect(onClose).not.toHaveBeenCalled();
});

it("sends only the fields that changed", async () => {
  const saves = api({ body: clientFixture });
  const onClose = show({ client: clientFixture });
  await userEvent.type(screen.getByLabelText("Phone"), "0400 000 000");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(saves()).toEqual([
    { method: "PATCH", path: "/clients/c1", body: { phone: "0400 000 000" } },
  ]);
});

it("saves nothing when nothing changed", async () => {
  const saves = api();
  const onClose = show({ client: clientFixture });
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
  expect(onClose).toHaveBeenCalled();
  expect(saves()).toEqual([]);
});

it("hints at a client with the same name without blocking", async () => {
  const saves = api({ status: 201, body: clientFixture });
  show();
  await userEvent.type(screen.getByLabelText(/^name/i), "zoë bakery");
  expect(await screen.findByText("You already have a client with this name")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Add client" }));
  await waitFor(() => expect(saves()).toHaveLength(1));
});
