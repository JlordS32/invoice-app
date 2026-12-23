import { expect, it } from "vitest";
import { settingsFixture } from "@/lib/test-fixtures";
import { toSetupErrors, toSetupForm, toSetupPatch, validateSetup } from "./setup-form";

const form = toSetupForm(settingsFixture);

it("starts from the saved settings", () => {
  expect(form).toMatchObject({ displayName: "Lind Studio", currency: "AUD", nextNumber: 7 });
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
