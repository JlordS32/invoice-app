import { expect, it } from "vitest";
import { settingsFixture } from "@/lib/test-fixtures";
import { startSetupForm, toSetupErrors, toSetupForm, toSetupPatch, validateSetup } from "./setup-form";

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

it("needs a business name and a whole first number", () => {
  expect(Object.keys(validateSetup({ ...form, displayName: "", nextNumber: 1.5 }))).toEqual([
    "displayName",
    "nextNumber",
  ]);
  expect(validateSetup(form)).toEqual({});
});

it("puts server problems on the field", () => {
  expect(toSetupErrors({ "invoicing.prefix": "Too long", "email.body": "No" })).toEqual({
    prefix: "Too long",
  });
});
