import { expect, type Page } from "@playwright/test";

export const expectNoSidewaysScroll = async (page: Page) => {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra).toBeLessThanOrEqual(0);
};

export const collectErrors = (page: Page): string[] => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
};

export const figure = (page: Page, label: string) =>
  page.getByText(label, { exact: true }).locator("..");

export const goTo = async (page: Page, name: string) => {
  await page
    .getByRole("complementary", { name: "Menu" })
    .getByRole("link", { name, exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
};
