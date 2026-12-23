import { expect, it } from "vitest";
import { settingsFixture } from "@/lib/test-fixtures";
import {
  startSetupForm,
  toSetupErrors,
  toSetupForm,
  toSetupPatch,
  validateSetup,
  withCurrency,
} from "./setup-form";

const form = toSetupForm(settingsFixture);

it("starts from the saved settings", () => {
  expect(form).toMatchObject({ displayName: "Lind Studio", currency: "AUD", nextNumber: 7 });
});

it("guesses currency and time zone only before the first setup", () => {
  const place = { timeZone: "Europe/London", language: "en-GB" };
  const fresh = {
    ...settingsFixture,
    business: { ...settingsFixture.business, displayName: "", timezone: "UTC" },
  };
  expect(startSetupForm(fresh, place)).toMatchObject({ currency: "GBP", timezone: place.timeZone });
  expect(startSetupForm(settingsFixture, place).currency).toBe("AUD");
});

it("puts every answer in its own section", () => {
  const patch = toSetupPatch({ ...form, displayName: " Lind ", bsb: "000-000", nextNumber: 12 });
  expect(patch.business).toMatchObject({ displayName: "Lind", currency: "AUD" });
  expect(patch.banking).toMatchObject({ bsb: "000-000" });
  expect(patch.invoicing).toMatchObject({ nextNumber: 12, prefix: "INV-" });
});

it("follows the currency with tax and paper until the owner types a tax", () => {
  const dollars = withCurrency(form, "USD");
  expect(dollars).toMatchObject({ taxLabel: "Sales tax", taxRate: Number.NaN });
  expect(toSetupPatch(dollars)).toMatchObject({ template: { paperSize: "letter" } });
  expect(withCurrency(dollars, "GBP")).toMatchObject({ taxLabel: "VAT", taxRate: 20 });
  const own = { ...form, taxLabel: "HST", taxRate: 13 };
  expect(withCurrency(own, "CAD")).toMatchObject({ taxLabel: "HST", taxRate: 13 });
});

it("asks for a blank tax rate and leaves tax out when not registered", () => {
  const euros = withCurrency(form, "EUR");
  expect(validateSetup({ ...euros, taxRegistered: true })).toEqual({ taxRate: "Enter your tax rate" });
  expect(validateSetup(euros)).toEqual({});
  expect(toSetupPatch(euros).invoicing).not.toHaveProperty("taxRate");
});

it("needs a business name and a whole first number", () => {
  expect(Object.keys(validateSetup({ ...form, displayName: "", nextNumber: 1.5 }))).toEqual([
    "displayName",
    "nextNumber",
  ]);
  expect(validateSetup(form)).toEqual({});
});

it("saves the optional email and address with the business", () => {
  const patch = toSetupPatch({ ...form, email: " a@b.test ", street: "1 Pier Road", country: "UK" });
  expect(patch.business).toMatchObject({
    email: "a@b.test",
    address: { street: "1 Pier Road", city: "", country: "UK" },
  });
  expect(toSetupErrors({ "business.address.city": "Too long" })).toEqual({ city: "Too long" });
});

it("puts server problems on the field", () => {
  expect(toSetupErrors({ "invoicing.prefix": "Too long", "email.body": "No" })).toEqual({
    prefix: "Too long",
  });
});
