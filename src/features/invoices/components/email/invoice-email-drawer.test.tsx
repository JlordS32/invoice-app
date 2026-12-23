import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { InvoiceDetail } from "@shared/contract";
import { invoice, settings, system } from "../../testing/fixtures";
import { renderAt, stubApi } from "../../testing/render";
import { InvoiceEmailDrawer } from "./invoice-email-drawer";

type Routes = Parameters<typeof stubApi>[0];

const draft = invoice({ status: "draft", number: null, sentAt: null });
const changed = { error: { code: "invoice_changed", message: "Changed", details: null } };

const open = async (current: InvoiceDetail, routes: Routes = {}, canEmail = true) => {
  const all: Routes = {
    "GET /settings": { body: settings },
    "GET /system": { body: system(canEmail) },
    "GET /invoices/i_1": { body: current },
    ...routes,
  };
  const calls = stubApi(all);
  const onClose = vi.fn();
  const onEdit = vi.fn();
  renderAt(
    <InvoiceEmailDrawer invoiceId="i_1" kind="send" open onClose={onClose} onEdit={onEdit} />,
  );
  await screen.findByLabelText("Message");
  const posts = () => calls.filter(({ route }) => route.startsWith("POST"));
  return { all, posts, onClose, onEdit, user: userEvent.setup() };
};

const send = () => screen.getByRole("button", { name: "Send invoice" });

describe("InvoiceEmailDrawer", () => {
  it("sends the version it opened with and says who got it", async () => {
    const { posts, onClose, user } = await open(invoice({ version: 4 }), {
      "POST /invoices/i_1/send": { body: { invoice: invoice(), refused: [] } },
    });
    await user.click(send());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(posts()[0].body).toMatchObject({ version: 4, to: "pay@harbour.example" });
    expect(await screen.findByText("INV-0042 emailed to pay@harbour.example.")).toBeTruthy();
  });

  it("uses the current address and offers to save another one", async () => {
    const current = invoice({ clientEmail: "new@harbour.example" });
    const { posts, user } = await open(current, {
      "POST /invoices/i_1/send": { body: { invoice: current, refused: [] } },
      "PATCH /clients/c_1": { body: {} },
    });
    const to = screen.getByLabelText("To");
    expect(to).toHaveProperty("value", "new@harbour.example");
    await user.clear(to);
    await user.type(to, "books@harbour.example");
    await user.click(send());
    fireEvent.click(await screen.findByRole("button", { name: "Save address" }));
    expect(await screen.findByText(/books@harbour.example is now the address/)).toBeTruthy();
    expect(posts()).toHaveLength(1);
  });

  it("asks before it drops a changed message", async () => {
    const { onClose, user } = await open(invoice());
    await user.type(screen.getByLabelText("Message"), "Hello");
    await user.keyboard("{Escape}");
    expect(await screen.findByRole("alertdialog")).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Close without sending" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("warns about refused copies instead of claiming success", async () => {
    const { user } = await open(invoice(), {
      "POST /invoices/i_1/send": {
        body: { invoice: invoice({ number: "INV-0050" }), refused: ["boss@bad.example"] },
      },
    });
    await user.click(send());
    expect(await screen.findByText(/The mail server refused boss@bad.example/)).toBeTruthy();
    expect(screen.queryByText(/INV-0050 emailed to/)).toBeNull();
  });

  it("keeps the message when the invoice changed, and reloads the new amounts", async () => {
    const { all, onClose, user } = await open(invoice(), {
      "POST /invoices/i_1/send": { status: 409, body: changed },
    });
    const message = screen.getByLabelText("Message");
    await user.type(message, " Cheers");
    all["GET /invoices/i_1"] = { body: invoice({ version: 2, total: 220, amountDue: 220 }) };
    await user.click(send());
    expect(await screen.findByText(/Nothing was sent/)).toBeTruthy();
    expect(message).toHaveProperty("value", "Hi Harbour Cafe, $110.00 is due. Cheers");
    expect(onClose).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Reload it" }));
    await waitFor(() =>
      expect(screen.getByLabelText("Message")).toHaveProperty(
        "value",
        "Hi Harbour Cafe, $220.00 is due.",
      ),
    );
  });

  it("warns before sending an invoice that is already late", async () => {
    const { onEdit, user } = await open({ ...draft, paymentDue: "2026-05-01" });
    expect(screen.getByText(/already late when it arrives/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Change the dates" }));
    expect(onEdit).toHaveBeenCalled();
  });

  it("mentions missing sender details without blocking", async () => {
    const empty = { street: null, city: null, postCode: null, country: null };
    await open({ ...draft, sender: { ...draft.sender, email: null, address: empty } });
    expect(screen.getByText(/Your address and email are not on this invoice/)).toBeTruthy();
    expect(send()).toHaveProperty("disabled", false);
  });

  it("does not ask for money on a paid invoice", async () => {
    await open(invoice({ status: "paid", amountPaid: 110, amountDue: 0, paidOn: "2026-05-09" }));
    const message = screen.getByLabelText<HTMLTextAreaElement>("Message").value;
    expect(message).toContain("Paid in full: 09 May 2026");
    expect(message).not.toMatch(/is due/);
  });

  it("counts as sent only after the owner says so", async () => {
    const issued = invoice({ sentAt: null, version: 2 });
    const { all, posts, onClose, user } = await open(
      draft,
      {
        "POST /invoices/i_1/issue": { body: issued },
        "GET /invoices/i_1/pdf": { body: "pdf" },
        "POST /invoices/i_1/mark-sent": { body: invoice() },
      },
      false,
    );
    all["GET /invoices/i_1"] = { body: issued };
    URL.createObjectURL = () => "blob:pdf";
    URL.revokeObjectURL = () => undefined;
    await user.click(screen.getByRole("button", { name: "Number and PDF" }));
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("link", { name: "Open mail app" })),
    );
    expect(posts()).toEqual([{ route: "POST /invoices/i_1/issue", body: { version: 1 } }]);
    await user.click(screen.getByRole("button", { name: "I sent it" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(posts().at(-1)).toEqual({ route: "POST /invoices/i_1/mark-sent", body: { version: 2 } });
  });

  it("moves focus to the problem when numbering fails", async () => {
    const error = { code: "oops", message: "No room left.", details: null };
    const { user } = await open(draft, { "POST /invoices/i_1/issue": { status: 500, body: { error } } }, false);
    await user.click(screen.getByRole("button", { name: "Number and PDF" }));
    const alert = await screen.findByRole("alert");
    await waitFor(() => expect(document.activeElement).toBe(alert));
  });
});
