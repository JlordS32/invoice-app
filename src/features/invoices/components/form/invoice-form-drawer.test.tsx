import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { client, invoice, settings, system } from "../../testing/fixtures";
import { pageOf, renderAt, stubApi } from "../../testing/render";
import { InvoiceFormDrawer } from "./invoice-form-drawer";

const base = {
  "GET /settings": { body: settings },
  "GET /system": { body: system() },
  "GET /clients": { body: pageOf([client]) },
};

const open = async (routes: Parameters<typeof stubApi>[0] = {}, props = {}) => {
  const calls = stubApi({ ...base, ...routes });
  const onClose = vi.fn();
  renderAt(<InvoiceFormDrawer open onClose={onClose} {...props} />);
  await screen.findByLabelText("What is this invoice for");
  return { calls, onClose, user: userEvent.setup() };
};

const fill = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText("What is this invoice for"), "Menu design");
  await user.type(screen.getByLabelText("What for"), "Hours");
  await user.clear(screen.getByLabelText("Quantity"));
  await user.type(screen.getByLabelText("Quantity"), "2.5");
  await user.type(screen.getByLabelText("Price each"), "33.33");
};

const postsTo = (calls: { route: string }[], route: string) =>
  calls.filter((call) => call.route === route);

describe("InvoiceFormDrawer", () => {
  it("marks wrong fields, focuses the first and sends nothing", async () => {
    const { calls, user } = await open();
    await user.click(screen.getByRole("button", { name: "Save draft" }));
    const picker = screen.getByLabelText("Client");
    expect(picker.getAttribute("aria-invalid")).toBe("true");
    const described = picker.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(described.some((id) => document.getElementById(id)?.textContent)).toBe(true);
    await waitFor(() => expect(document.activeElement).toBe(picker));
    expect(postsTo(calls, "POST /invoices")).toHaveLength(0);
  });

  it("saves a draft with exact numbers and the settings defaults", async () => {
    const { calls, onClose, user } = await open(
      { "POST /invoices": { status: 201, body: invoice({ status: "draft", number: null }) } },
      { clientId: client.id },
    );
    await fill(user);
    expect(screen.getAllByText("$91.66").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Save draft" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(postsTo(calls, "POST /invoices")).toEqual([
      expect.objectContaining({
        body: expect.objectContaining({
          clientId: client.id,
          description: "Menu design",
          createdAt: "2026-05-10",
          paymentTerms: 14,
          taxRate: 10,
          items: [{ name: "Hours", quantity: 2.5, price: 33.33 }],
        }),
      }),
    ]);
  });

  it("says before saving that email is not set up", async () => {
    await open();
    expect(screen.getByRole("button", { name: "Save and continue" })).toBeTruthy();
    expect(screen.getByText(/Email isn't set up/)).toBeTruthy();
  });

  it("tells the server it was sent when marking as sent", async () => {
    const { calls, onClose, user } = await open(
      { "POST /invoices": { status: 201, body: invoice() } },
      { clientId: client.id },
    );
    await fill(user);
    await user.click(screen.getByRole("button", { name: "More ways to save" }));
    await user.click(screen.getByRole("menuitem", { name: "Save and mark as sent" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(postsTo(calls, "POST /invoices")[0]).toMatchObject({ body: { markSent: true } });
  });

  it("puts a server problem on its field and keeps the form open", async () => {
    const error = {
      code: "validation_error",
      message: "Bad request",
      details: { issues: [{ path: "items.0.price", message: "Too high." }] },
    };
    const { onClose, user } = await open(
      { "POST /invoices": { status: 400, body: { error } } },
      { clientId: client.id },
    );
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Save draft" }));
    expect(await screen.findByText("Too high.")).toBeTruthy();
    expect(screen.getByLabelText("Price each").getAttribute("aria-invalid")).toBe("true");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("survives an emptied date", async () => {
    const { calls, user } = await open({}, { clientId: client.id });
    await fill(user);
    await user.clear(screen.getByLabelText("Invoice date"));
    await user.click(screen.getByRole("button", { name: "Save draft" }));
    expect(screen.getByLabelText("Invoice date").getAttribute("aria-invalid")).toBe("true");
    expect(postsTo(calls, "POST /invoices")).toHaveLength(0);
  });

  it("asks before it drops changes", async () => {
    const { onClose, user } = await open();
    await user.type(screen.getByLabelText("What is this invoice for"), "x");
    await user.keyboard("{Escape}");
    const dialog = await screen.findByRole("alertdialog");
    expect(onClose).not.toHaveBeenCalled();
    await user.click(within(dialog).getByRole("button", { name: "Close without saving" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("keeps what was typed when the invoice changed somewhere else, and can reload", async () => {
    const error = { code: "invoice_changed", message: "Changed", details: null };
    const { calls, onClose, user } = await open(
      {
        "GET /invoices/i_1": { body: invoice({ version: 3 }) },
        "PATCH /invoices/i_1": { status: 409, body: { error } },
      },
      { invoice: { id: "i_1" } },
    );
    const about = screen.getByLabelText("What is this invoice for");
    await user.clear(about);
    await user.type(about, "Mine");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("This was changed somewhere else.")).toBeTruthy();
    expect(postsTo(calls, "PATCH /invoices/i_1")[0]).toMatchObject({ body: { version: 3 } });
    expect(about).toHaveProperty("value", "Mine");
    expect(onClose).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Reload it" }));
    await waitFor(() =>
      expect(screen.getByLabelText("What is this invoice for")).toHaveProperty(
        "value",
        "Website refresh",
      ),
    );
  });

  it("takes a deposit off, but never below zero", async () => {
    const { calls, user } = await open({}, { clientId: client.id });
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Take off a deposit" }));
    const deposit = screen.getByLabelText("Deposit before GST");
    expect(deposit).toHaveProperty("value", "");
    expect(screen.queryByText(/less than zero/)).toBeNull();
    await user.type(deposit, "500");
    expect(screen.getByText("$500.00 + $50.00 GST = $550.00 comes off.")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Save draft" }));
    expect(postsTo(calls, "POST /invoices")).toHaveLength(0);
    expect(screen.getByText(/less than zero/)).toBeTruthy();
  });

  it("makes a new client from the typed name with the keyboard alone", async () => {
    const added = { ...client, id: "c_2", name: "Harbour Bakery" };
    const { calls, user } = await open({ "POST /clients": { status: 201, body: added } });
    await user.click(screen.getByLabelText("Client"));
    await user.type(screen.getByRole("combobox", { name: "Search clients" }), "Harbour Bakery");
    expect(screen.getByRole("option", { name: 'Create "Harbour Bakery"' })).toBeTruthy();
    await user.keyboard("{Enter}");
    expect(await screen.findByLabelText(/Client name/)).toHaveProperty("value", "Harbour Bakery");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Email")));
    await user.keyboard("{Enter}");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByLabelText("What is this invoice for")),
    );
    expect(postsTo(calls, "POST /clients")[0]).toMatchObject({ body: { name: "Harbour Bakery" } });
    expect(postsTo(calls, "POST /invoices")).toHaveLength(0);
  });

  it("shows the client of a sent invoice but never offers to change it", async () => {
    await open({ "GET /invoices/i_1": { body: invoice() } }, { invoice: { id: "i_1" } });
    expect(screen.getByText("Harbour Cafe")).toBeTruthy();
    expect(screen.queryByLabelText("Client")).toBeNull();
    expect(screen.queryByRole("button", { name: "Save draft" })).toBeNull();
  });
});
