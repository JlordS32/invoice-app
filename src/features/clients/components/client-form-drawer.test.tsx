import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { clientFixture, fakeApi } from "@/lib/test-fixtures";
import { ClientFormDrawer } from "./client-form-drawer";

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
  const requests = fakeApi(() => ({ status: 201, body: clientFixture }));
  const onClose = show();
  await userEvent.type(screen.getByLabelText(/^name/i), " Zoë Bakery ");
  await userEvent.click(screen.getByRole("button", { name: "Add client" }));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(requests[0]).toMatchObject({
    method: "POST",
    path: "/clients",
    body: { name: "Zoë Bakery", email: null, phone: null, address: { city: null } },
  });
});

it("asks for a name before sending anything", async () => {
  const requests = fakeApi(() => ({}));
  show();
  await userEvent.click(screen.getByRole("button", { name: "Add client" }));
  expect(screen.getByText("Enter a name")).toBeTruthy();
  expect(requests).toEqual([]);
});

it("shows a server problem at its field and keeps the form open", async () => {
  fakeApi(() => ({
    status: 400,
    body: {
      error: {
        code: "validation_error",
        message: "Invalid",
        details: { issues: [{ path: "address.city", code: "too_big", message: "City is too long" }] },
      },
    },
  }));
  const onClose = show({ client: clientFixture });
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
  const city = await screen.findByRole("textbox", { name: /city/i, description: "City is too long" });
  expect(city.getAttribute("aria-invalid")).toBe("true");
  expect(onClose).not.toHaveBeenCalled();
});
