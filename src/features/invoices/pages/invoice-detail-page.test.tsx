import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { InvoiceDetail } from "@shared/contract";
import { client, invoice, settings, system } from "../testing/fixtures";
import { pageOf, renderAt, stubApi } from "../testing/render";
import { InvoiceDetailPage } from "./invoice-detail-page";

type Routes = Parameters<typeof stubApi>[0];

const open = async (current: InvoiceDetail, routes: Routes = {}, canEmail = false) => {
  const calls = stubApi({
    "GET /settings": { body: settings },
    "GET /system": { body: system(canEmail) },
    "GET /clients": { body: pageOf([client]) },
    "GET /events": { body: [] },
    "GET /invoices/i_1": { body: current },
    ...routes,
  });
  const router = renderAt(<InvoiceDetailPage />, "/invoices/i_1", "/invoices/:id");
  await screen.findByRole("heading", { level: 1 });
  return { calls, router, user: userEvent.setup() };
};

const buttons = () => screen.getAllByRole("button").map((button) => button.textContent?.trim());
const routesOf = (calls: { route: string }[]) =>
  calls.map((call) => call.route).filter((route) => !route.startsWith("GET"));

const payment = { id: 5, amount: 40, date: "2026-05-05", method: "bank", note: null, createdAt: 1 };
const partPaid = () =>
  invoice({
    status: "partial",
    amountPaid: 40,
    amountDue: 70,
    payments: [payment] as unknown as InvoiceDetail["payments"],
  });

describe("InvoiceDetailPage", () => {
  it("offers a draft only what a draft can do", async () => {
    const { user } = await open(invoice({ status: "draft", number: null }));
    expect(buttons()).toEqual(["Send", "Edit", "More"]);
    expect(screen.queryByRole("button", { name: "Record payment" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "More" }));
    for (const name of ["Mark as sent", "Delete"])
      expect(screen.getByRole("menuitem", { name })).toBeTruthy();
    expect(screen.queryByRole("menuitem", { name: /void/i })).toBeNull();
  });

  it("offers no money or email actions on a void invoice", async () => {
    await open(invoice({ status: "void" }));
    for (const name of ["Edit", "Send again", "Send reminder", "Record payment"])
      expect(screen.queryByRole("button", { name })).toBeNull();
  });

  it("voids only after a clear yes", async () => {
    const { calls, user } = await open(invoice(), {
      "POST /invoices/i_1/void": { body: invoice({ status: "void" }) },
    });
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(screen.getByRole("menuitem", { name: /void/i }));
    const dialog = await screen.findByRole("alertdialog");
    expect(routesOf(calls)).toEqual([]);
    await user.click(within(dialog).getByRole("button", { name: /void/i }));
    await waitFor(() => expect(routesOf(calls)).toEqual(["POST /invoices/i_1/void"]));
  });

  it("explains when the invoice changed before voiding, and reloads it", async () => {
    const error = { code: "invoice_changed", message: "Changed", details: null };
    const { calls, user } = await open(invoice({ version: 3 }), {
      "POST /invoices/i_1/void": { status: 409, body: { error } },
    });
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(screen.getByRole("menuitem", { name: /void/i }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: /void/i }));
    expect(await within(dialog).findByText(/Nothing was done/)).toBeTruthy();
    expect(calls.find(({ route }) => route.startsWith("POST"))?.body).toEqual({ version: 3 });
    await user.click(within(dialog).getByRole("button", { name: "Reload it" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(routesOf(calls)).toHaveLength(1);
  });

  it("refuses a payment above the balance, then records a good one", async () => {
    const { calls, user } = await open(invoice(), {
      "POST /invoices/i_1/payments": { status: 201, body: partPaid() },
    });
    await user.click(screen.getByRole("button", { name: "Record payment" }));
    const dialog = await screen.findByRole("dialog");
    const amount = within(dialog).getByLabelText("Amount");
    await user.clear(amount);
    await user.type(amount, "500");
    await user.click(within(dialog).getByRole("button", { name: "Record payment" }));
    expect(within(dialog).getByText("Only $110.00 is still owed.")).toBeTruthy();
    expect(routesOf(calls)).toEqual([]);
    await user.clear(amount);
    await user.type(amount, "40");
    await user.click(within(dialog).getByRole("button", { name: "Record payment" }));
    expect(await screen.findByText("$40.00 recorded. $70.00 is still owed.")).toBeTruthy();
    expect(calls.find((call) => call.route.startsWith("POST"))?.body).toEqual({
      amount: 40,
      date: "2026-05-10",
      method: "bank",
      note: null,
      version: 1,
    });
  });

  it("removes a payment and can put it back", async () => {
    const { calls, user } = await open(partPaid(), {
      "DELETE /invoices/i_1/payments/5": { body: invoice() },
      "POST /invoices/i_1/payments": { status: 201, body: partPaid() },
    });
    await user.click(screen.getByRole("button", { name: /remove.*payment/i }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: /remove/i }));
    await user.click(await screen.findByRole("button", { name: "Undo" }));
    await waitFor(() =>
      expect(routesOf(calls)).toEqual([
        "DELETE /invoices/i_1/payments/5",
        "POST /invoices/i_1/payments",
      ]),
    );
  });

  it("keeps a typed payment when the invoice changed, then reloads the balance", async () => {
    const error = { code: "invoice_changed", message: "Changed", details: null };
    const routes: Routes = { "POST /invoices/i_1/payments": { status: 409, body: { error } } };
    const { user } = await open(invoice(), routes);
    await user.click(screen.getByRole("button", { name: "Record payment" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText("Note"), "Cash");
    await user.click(within(dialog).getByRole("button", { name: "Record payment" }));
    expect(await within(dialog).findByText(/The payment is not recorded/)).toBeTruthy();
    expect(within(dialog).getByLabelText("Note")).toHaveProperty("value", "Cash");
    expect(within(dialog).getByRole("button", { name: "Reload it" })).toBeTruthy();
  });

  it("says an issued invoice was not sent yet and offers to finish", async () => {
    const { calls, user } = await open(invoice({ sentAt: null }), {
      "POST /invoices/i_1/mark-sent": { body: invoice() },
    });
    expect(screen.getByText(/Not sent yet/)).toBeTruthy();
    expect(buttons()).toContain("Finish sending");
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(screen.getByRole("menuitem", { name: "Mark as sent" }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Mark as sent" }));
    await waitFor(() => expect(routesOf(calls)).toEqual(["POST /invoices/i_1/mark-sent"]));
  });

  it("explains how to correct an invoice that has a payment", async () => {
    await open(partPaid());
    expect(screen.getByText(/can't be edited or voided while it has a payment/)).toBeTruthy();
  });

  it("warns that the client may have the older version after an edit", async () => {
    const events = [{ id: "2", type: "invoice_edited", createdAt: 2 }];
    await open(invoice(), { "GET /events": { body: pageOf(events) } });
    expect(await screen.findByText(/may still have the older version/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Send again" })).toBeTruthy();
  });

  it("says nothing was sent when email is not set up", async () => {
    const { calls, user } = await open(invoice({ status: "draft", number: null }));
    await user.click(screen.getByRole("button", { name: "Send" }));
    const dialog = await screen.findByRole("dialog");
    expect(await within(dialog).findByText(/you send this one yourself/)).toBeTruthy();
    expect(within(dialog).queryByRole("button", { name: "Send invoice" })).toBeNull();
    const steps = within(dialog).getAllByRole("listitem");
    expect(steps.map((step) => within(step).getByRole("button").textContent)).toEqual([
      "Number and PDF",
      "Open mail app",
      "I sent it",
    ]);
    expect(within(dialog).getByLabelText("Subject")).toHaveProperty("value", "Invoice (number)");
    expect(routesOf(calls)).toEqual([]);
  });

  it("sends through the server and stays open when that fails", async () => {
    const error = { code: "email_failed", message: "The mail server said no.", details: null };
    const { user } = await open(
      invoice(),
      { "POST /invoices/i_1/send": { status: 502, body: { error } } },
      true,
    );
    await user.click(screen.getByRole("button", { name: "More" }));
    await user.click(screen.getByRole("menuitem", { name: "Send again" }));
    await user.click(await screen.findByRole("button", { name: "Send invoice" }));
    expect((await screen.findAllByText("The mail server said no.")).length).toBeGreaterThan(0);
    expect(screen.queryByText(/emailed to/)).toBeNull();
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("says not found only when the server does", async () => {
    stubApi({ "GET /invoices/i_1": { status: 500 }, "GET /system": { body: system() } });
    renderAt(<InvoiceDetailPage />, "/invoices/i_1", "/invoices/:id");
    expect(await screen.findByRole("button", { name: /try again/i })).toBeTruthy();
    expect(screen.queryByText("Invoice not found")).toBeNull();
  });
});
