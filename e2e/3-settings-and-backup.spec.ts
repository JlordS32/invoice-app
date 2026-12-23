import { expect, test } from "@playwright/test";
import { collectErrors } from "./helpers";

let errors: string[] = [];

test.describe.configure({ mode: "serial" });
test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});
test.afterEach(() => {
  expect(errors).toEqual([]);
});

test("settings show errors at the field and save", async ({ page }) => {
  await page.goto("/settings?tab=invoicing");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Payment terms").fill("-3");
  await page.getByRole("button", { name: /^Save/ }).click();
  await expect(page.getByText("Enter a number of days from 0 to 365")).toBeVisible();
  await expect(page.getByLabel("Payment terms")).toBeFocused();
  await expect(page.getByLabel("Payment terms")).toBeInViewport();
  await page.goto("/settings?tab=invoicing");
  await page.getByLabel("Payment terms").fill("-3");
  await page.getByRole("link", { name: "Business", exact: true }).click();
  await expect(page.getByLabel("Legal name")).toBeVisible();
  await page.getByRole("button", { name: /^Save/ }).click();
  await expect(page.getByLabel("Payment terms")).toBeFocused();
  await page.getByLabel("Payment terms").fill("30");
  await page.getByRole("button", { name: /^Save/ }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: /^Save/ }).click();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel("Payment terms")).toHaveValue("30");
});

test("a backup brings everything back", async ({ page }) => {
  await page.goto("/settings?tab=data");
  const waiting = page.waitForEvent("download");
  await page.getByText("Download backup").click();
  const backup = await (await waiting).path();

  await page.goto("/clients?new=1");
  const drawer = page.getByRole("dialog", { name: "Add a client" });
  await drawer.getByLabel(/^Name/).fill("Added after the backup");
  await drawer.getByRole("button", { name: "Add client" }).click();
  await expect(page.getByText("Added after the backup").first()).toBeVisible();

  await page.goto("/settings?tab=data");
  await page.getByLabel("Backup file").setInputFiles(backup);
  await page.getByRole("button", { name: "Replace everything" }).click();
  await expect(page.getByText("Backup restored")).toBeVisible();
  await page.goto("/clients");
  await expect(page.getByText("Harbour Bakery").first()).toBeVisible();
  await expect(page.getByText("Added after the backup")).toHaveCount(0);
});
