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
          issue: false,
        }),
      }),
    ]);
  });

  it("asks the server to issue when marking as sent", async () => {
    const { calls, onClose, user } = await open(
      { "POST /invoices": { status: 201, body: invoice() } },
      { clientId: client.id },
    );
    await fill(user);
    await user.click(screen.getByRole("button", { name: /mark as sent/i }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(postsTo(calls, "POST /invoices")[0]).toMatchObject({ body: { issue: true } });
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

  it("shows the client of a sent invoice but never offers to change it", async () => {
    await open({ "GET /invoices/i_1": { body: invoice() } }, { invoice: { id: "i_1" } });
    expect(screen.getByText("Harbour Cafe")).toBeTruthy();
    expect(screen.queryByLabelText("Client")).toBeNull();
    expect(screen.queryByRole("button", { name: "Save draft" })).toBeNull();
  });
});
