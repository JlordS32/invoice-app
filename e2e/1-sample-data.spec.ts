import { expect, test } from "@playwright/test";
import { collectErrors, expectNoSidewaysScroll } from "./helpers";

const PAGES = [
  "/",
  "/invoices",
  "/recurring",
  "/clients",
  "/insights?months=12",
  "/template",
  "/settings",
  "/settings?tab=payment",
  "/settings?tab=invoicing",
  "/settings?tab=email",
  "/settings?tab=data",
];

test.describe.configure({ mode: "serial" });

test("load the sample data from the welcome page", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome to Invoice App" })).toBeVisible();
  await page.getByRole("button", { name: /Look around with sample data/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Good|Working late/ })).toBeVisible();
  await expect(page.getByText("This is sample data")).toBeVisible();
});

test("every page works on a phone", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const errors = collectErrors(page);
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/^Loading/)).toHaveCount(0);
    await expectNoSidewaysScroll(page);
  }
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Invoices", exact: true }).click();
  await expect(page).toHaveTitle(/^Invoices/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/clients?new=1");
  await expect(page.getByRole("dialog", { name: "Add a client" })).toBeVisible();
  await expectNoSidewaysScroll(page);
  expect(errors).toEqual([]);
  await context.close();
});

test("search and shortcuts", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
  await page.keyboard.press("?");
  await expect(page.getByRole("dialog")).toContainText("New invoice");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.keyboard.press("ControlOrMeta+k");
  await page.getByRole("combobox", { name: "Search" }).fill("INV-0001");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/invoices\/.+/);
  await page.goto("/insights");
  await expect(page.getByRole("heading", { level: 1, name: "Insights" })).toBeVisible();
  await page.keyboard.press("n");
  await expect(page.getByRole("dialog", { name: "New invoice" })).toBeVisible();
});

test("dark mode is remembered", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("clear the sample data", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Clear and start for real" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Clear and start" }).click();
  await expect(page.getByRole("heading", { name: "Welcome to Invoice App" })).toBeVisible();
});
