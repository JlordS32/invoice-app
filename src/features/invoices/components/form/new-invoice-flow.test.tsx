import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { client, invoice, settings, system } from "../../testing/fixtures";
import { pageOf, renderAt, stubApi } from "../../testing/render";
import { InvoiceFormDrawer } from "./invoice-form-drawer";

const added = { ...client, id: "c_2", name: "Harbour Bakery" };
const draft = invoice({ status: "draft", number: null, sentAt: null });

const open = async (props = {}, shownSettings = settings, edited = draft) => {
  const calls = stubApi({
    "GET /settings": { body: shownSettings },
    "GET /system": { body: system() },
    "GET /clients": { body: pageOf([client]) },
    "GET /invoices/i_1": { body: edited },
    "POST /clients": { status: 201, body: added },
    "POST /invoices": { status: 201, body: draft },
    "PATCH /invoices/i_1": { body: draft },
  });
  const onClose = vi.fn();
  renderAt(<InvoiceFormDrawer open onClose={onClose} {...props} />);
  await screen.findByLabelText("Invoice title");
  const saved = () => calls.filter(({ route }) => !route.startsWith("GET"));
  return { saved, onClose, user: userEvent.setup() };
};

const startClient = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
  await user.click(screen.getByLabelText("Client"));
  await user.type(screen.getByRole("combobox", { name: "Search clients" }), `${name}{Enter}`);
  return screen.findByLabelText("Client name");
};

const fillWork = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText("Invoice title"), "Menus");
  await user.type(screen.getByLabelText("Item"), "Design");
  await user.type(screen.getByLabelText("Price each"), "1000");
};

it("adds an unfinished new client first when the invoice is saved", async () => {
  const { saved, onClose, user } = await open();
  await startClient(user, "Harbour Bakery");
  await fillWork(user);
  await user.click(screen.getByRole("button", { name: "Save draft" }));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(saved()).toMatchObject([
    { route: "POST /clients", body: { name: "Harbour Bakery" } },
    { route: "POST /invoices", body: { clientId: "c_2" } },
  ]);
});

it("names an untitled invoice after its first item", async () => {
  const { saved, onClose, user } = await open({ clientId: client.id });
  await fillWork(user);
  await user.clear(screen.getByLabelText("Invoice title"));
  await user.click(screen.getByRole("button", { name: "Save draft" }));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(saved()[0].body.description).toBe("Design");
});

it("shows what is wrong with the new client there and saves nothing", async () => {
  const { saved, user } = await open();
  const name = await startClient(user, "Harbour Bakery");
  await user.clear(name);
  await fillWork(user);
  await user.click(screen.getByRole("button", { name: "Save draft" }));
  await waitFor(() => expect(document.activeElement).toBe(name));
  expect(name.getAttribute("aria-invalid")).toBe("true");
  expect(saved()).toEqual([]);
});

it("stores a deposit as a negative line", async () => {
  const { saved, onClose, user } = await open({ clientId: client.id });
  await fillWork(user);
  await user.click(screen.getByRole("button", { name: "Take off a deposit" }));
  await user.type(screen.getByLabelText("Deposit before GST"), "200");
  expect(screen.getAllByText("$880.00").length).toBeGreaterThan(0);
  await user.click(screen.getByRole("button", { name: "Save draft" }));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(saved()[0].body.items).toMatchObject([{ price: 1000 }, { quantity: 1, price: -200 }]);
});

it("asks for the deposit amount only on saving", async () => {
  const { saved, user } = await open({ clientId: client.id });
  await fillWork(user);
  await user.click(screen.getByRole("button", { name: "Take off a deposit" }));
  const deposit = screen.getByLabelText("Deposit before GST");
  expect(deposit.getAttribute("aria-invalid")).not.toBe("true");
  await user.click(screen.getByRole("button", { name: "Save draft" }));
  expect(deposit.getAttribute("aria-invalid")).toBe("true");
  expect(saved()).toEqual([]);
});

it("shows an existing negative line as a positive deposit", async () => {
  const items = [
    { id: 1, name: "Hours", quantity: 1, price: 100, total: 100 },
    { id: 2, name: "Deposit", quantity: 1, price: -40, total: -40 },
  ];
  await open({ invoice: { id: "i_1" } }, settings, { ...draft, items });
  expect(screen.getByLabelText("Deposit before GST")).toHaveProperty("value", "40");
});

it("hides tax when the business is not registered, unless the invoice has it", async () => {
  const unregistered = {
    ...settings,
    invoicing: { ...settings.invoicing, taxRegistered: false },
  };
  const { user } = await open({}, unregistered);
  expect(screen.queryByLabelText(/GST/)).toBeNull();
  await user.click(screen.getByRole("button", { name: "Take off a deposit" }));
  expect(screen.getByLabelText("Deposit")).toBeTruthy();
  expect(screen.queryByText(/GST/)).toBeNull();
});
