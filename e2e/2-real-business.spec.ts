import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { collectErrors, figure, goTo } from "./helpers";

const PDF_HEADER = "%PDF-";
let errors: string[] = [];

test.describe.configure({ mode: "serial" });
test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});
test.afterEach(() => {
  expect(errors).toEqual([]);
});

test("set up a business", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Set up my business/ }).click();
  await page.getByRole("button", { name: "Finish setup" }).click();
  await expect(page.getByText("Enter your business name")).toBeVisible();
  await page.getByLabel(/^Business name/).fill("Lind Studio");
  await page.getByLabel("Your name").fill("Rosa Lind");
  await page.getByLabel("I am registered for tax").click();
  await page.getByLabel("Account number").fill("12345678");
  await page.getByLabel("First number").fill("41");
  await expect(page.getByText("INV-0041")).toBeVisible();
  await page.getByRole("button", { name: "Finish setup" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /, Rosa$/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Add your first client" })).toBeVisible();
});

test("add a client with only a name, then edit it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add client" }).first().click();
  const drawer = page.getByRole("dialog", { name: "Add a client" });
  await drawer.getByLabel(/^Name/).fill("Harbour Bakery");
  await drawer.getByRole("button", { name: "Add client" }).click();
  await expect(page.getByRole("heading", { name: "Make your first invoice" })).toBeVisible();
  await goTo(page, "Clients");
  await page.getByRole("link", { name: /Harbour Bakery/ }).first().click();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByLabel("Email").fill("accounts@harbour.example.com");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.getByRole("link", { name: "accounts@harbour.example.com" }),
  ).toBeVisible();
});

test("invoice 7.5 hours, send it and get paid in two parts", async ({ page }) => {
  await page.goto("/invoices?new=1");
  const drawer = page.getByRole("dialog", { name: "New invoice" });
  await drawer.getByRole("button", { name: /Client/ }).click();
  await page.getByRole("option", { name: /Harbour Bakery/ }).click();
  await drawer.getByLabel("Invoice title").fill("Shop sign");
  await drawer.getByLabel("Item", { exact: true }).fill("Design hours");
  await drawer.getByLabel("Quantity").fill("7.5");
  await drawer.getByLabel("Price each").fill("80");
  await expect(drawer.getByText("$660.00").first()).toBeVisible();
  await drawer.getByRole("button", { name: "Save draft" }).click();
  await expect(drawer).toHaveCount(0);
  await page.getByRole("link", { name: /Draft|Shop sign|Harbour/ }).first().click();
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Mark as sent" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Mark as sent" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("INV-0041");

  await page.getByRole("button", { name: "Record payment" }).click();
  const payment = page.getByRole("dialog", { name: "Record a payment" });
  await payment.getByLabel("Amount").fill("200");
  await payment.getByRole("button", { name: "Record payment" }).click();
  await expect(payment).toHaveCount(0);
  await expect(page.getByText("Part paid", { exact: true }).first()).toBeVisible();

  await page.goto("/");
  await expect(figure(page, "Owed to you")).toContainText("$460.00");
  await expect(figure(page, "Collected this month")).toContainText("$200.00");

  await page.goto("/invoices");
  await page.getByRole("link", { name: /INV-0041|Shop sign/ }).first().click();
  await page.getByRole("button", { name: "Record payment" }).click();
  await payment.getByRole("button", { name: /Mark fully paid today/ }).click();
  await expect(payment).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Record payment" })).toHaveCount(0);
});

test("overview and insights show the same money", async ({ page }) => {
  await page.goto("/");
  await expect(figure(page, "Owed to you")).toContainText("$0.00");
  await expect(figure(page, "Collected this month")).toContainText("$660.00");
  await goTo(page, "Insights");
  await expect(figure(page, "Collected").first()).toContainText("$660.00");
  await expect(figure(page, "Paid on time")).toContainText("100%");
  const quarters = page.getByRole("region", { name: "By quarter" });
  await expect(quarters.getByRole("row").nth(1)).toContainText("$60.00");
  await page.getByRole("button", { name: "By payment date" }).click();
  await expect(quarters.getByRole("row").nth(1)).toContainText("$660.00");
  const months = page.getByRole("region", { name: "Month by month" });
  await expect(months.getByRole("row", { name: /^Total/ })).toContainText("$60.00");
  await page.getByRole("button", { name: "12 months" }).click();
  await expect(page).toHaveURL(/months=12/);
  await expect(months.getByRole("row")).toHaveCount(14);
});

test("invoice a brand new client without email, with the keyboard", async ({ page }) => {
  await page.goto("/invoices?new=1");
  const drawer = page.getByRole("dialog", { name: "New invoice" });
  await drawer.getByRole("button", { name: /Client/ }).press("Enter");
  await page.getByRole("combobox", { name: "Search clients" }).fill("Tide Cafe");
  await page.keyboard.press("Enter");
  await expect(drawer.getByLabel(/^Client name/)).toHaveValue("Tide Cafe");
  await page.keyboard.press("Enter");
  await expect(drawer.getByLabel("Invoice title")).toBeFocused();
  await page.keyboard.type("Menus");
  await drawer.getByLabel("Item", { exact: true }).fill("Design");
  await drawer.getByLabel("Price each").fill("1000");
  await drawer.getByRole("button", { name: "Take off a deposit" }).click();
  await drawer.getByLabel("Deposit before GST").fill("200");
  await expect(drawer.getByText("$200.00 + $20.00 GST = $220.00 comes off.")).toBeVisible();
  await expect(drawer.getByText("$880.00").first()).toBeVisible();
  await drawer.getByRole("button", { name: "Save and continue" }).click();
  const send = page.getByRole("dialog", { name: "Send invoice" });
  await expect(send.getByRole("button", { name: "Number and PDF" })).toBeVisible();
  await expect(page.getByText("Draft saved.")).toHaveCount(0);
  await expect(send.getByRole("button", { name: "I sent it" })).toBeDisabled();
});

test("an issued invoice counts as sent only after you say so", async ({ page }) => {
  const list = await page.request.get("/api/v1/invoices?limit=100");
  const { data } = (await list.json()) as {
    data: { id: string; version: number; description: string }[];
  };
  const { id, version } = data.find(({ description }) => description === "Menus") ?? data[0];
  const issue = () => page.request.post(`/api/v1/invoices/${id}/issue`, { data: { version } });
  expect((await issue()).ok()).toBe(true);
  expect((await issue()).status()).toBe(409);
  await page.goto(`/invoices/${id}`);
  await expect(page.getByText(/Not sent yet/)).toBeVisible();
  await expect(page.getByRole("table").getByText("Less deposit")).toHaveCount(0);
  await expect(page.getByText("-$200.00", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Finish sending" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "I sent it" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText(/Not sent yet/)).toHaveCount(0);
  await expect(page.getByText("Marked as sent").first()).toBeVisible();
});

test("voiding stops when the invoice changed in another tab", async ({ page }) => {
  await page.goto("/invoices");
  await page.getByRole("link", { name: /INV-0042/ }).first().click();
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Void" }).click();
  const question = page.getByRole("alertdialog");
  await expect(question).toBeVisible();
  const path = `/api/v1${new URL(page.url()).pathname}`;
  const { version } = (await (await page.request.get(path)).json()) as { version: number };
  await page.request.patch(path, { data: { version, description: "Menus and signs" } });
  await question.getByRole("button", { name: "Void invoice" }).click();
  await expect(question.getByText(/Nothing was done/)).toBeVisible();
  await question.getByRole("button", { name: "Reload it" }).click();
  await expect(question).toHaveCount(0);
  await expect(page.getByText(/Menus and signs/).first()).toBeVisible();
  errors = errors.filter((message) => !message.includes("409"));
});

test("saving an invoice adds the client you were still typing", async ({ page }) => {
  await page.goto("/invoices?new=1");
  const drawer = page.getByRole("dialog", { name: "New invoice" });
  await drawer.getByRole("button", { name: /Client/ }).click();
  await page.getByRole("combobox", { name: "Search clients" }).fill("Quay Books");
  await page.keyboard.press("Enter");
  await drawer.getByLabel("Invoice title").fill("Shelf labels");
  await drawer.getByLabel("Item", { exact: true }).fill("Print");
  await drawer.getByLabel("Price each").fill("90");
  await drawer.getByRole("button", { name: "Save draft" }).click();
  await expect(drawer).toHaveCount(0);
  await expect(page.getByText("Quay Books").first()).toBeVisible();
});

test("the invoice downloads as a PDF", async ({ page }) => {
  const system = (await (await page.request.get("/api/v1/system")).json()) as {
    pdf: { available: boolean };
  };
  test.skip(!system.pdf.available, "This computer has no Chromium for the server to use");
  await page.goto("/invoices");
  await page.getByRole("link", { name: /INV-0041|Shop sign/ }).first().click();
  const waiting = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF" }).click();
  const file = await readFile(await (await waiting).path());
  expect(file.subarray(0, PDF_HEADER.length).toString()).toBe(PDF_HEADER);
});
