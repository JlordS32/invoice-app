import { describe, expect, it } from "vitest";
import { settingsFixture } from "@/lib/test-fixtures";
import { listChanges, rebaseDraft, toSaveDiffs, toSettingsPatch } from "./settings-diff";
import { serverFieldErrors, validateSettings } from "./validate";

const changed = {
  ...settingsFixture,
  business: { ...settingsFixture.business, displayName: "Lind and Co" },
  invoicing: { ...settingsFixture.invoicing, taxRegistered: true, paymentTerms: 30 },
};

describe("settings changes", () => {
  it("finds nothing when nothing changed", () => {
    expect(listChanges(settingsFixture, structuredClone(settingsFixture))).toEqual([]);
  });

  it("sends only the fields that changed", () => {
    expect(toSettingsPatch(listChanges(settingsFixture, changed))).toEqual({
      business: { displayName: "Lind and Co" },
      invoicing: { taxRegistered: true, paymentTerms: 30 },
    });
  });

  it("shows before and after in plain words", () => {
    const diffs = toSaveDiffs(listChanges(settingsFixture, changed));
    expect(diffs).toContainEqual(expect.objectContaining({ before: "Off", after: "On" }));
    expect(diffs).toContainEqual(
      expect.objectContaining({ before: "Lind Studio", after: "Lind and Co" }),
    );
  });
});

describe("settings that change while you type", () => {
  it("keeps your edits and takes the rest", () => {
    const latest = {
      ...settingsFixture,
      invoicing: { ...settingsFixture.invoicing, nextNumber: 99, paymentTerms: 7 },
    };
    const next = rebaseDraft(settingsFixture, changed, latest);
    expect(next.invoicing).toMatchObject({ nextNumber: 99, paymentTerms: 30, taxRegistered: true });
    expect(next.business.displayName).toBe("Lind and Co");
    expect(Object.keys(toSettingsPatch(listChanges(latest, next)).invoicing ?? {})).toEqual([
      "paymentTerms",
      "taxRegistered",
    ]);
  });
});

describe("settings checks", () => {
  it("accepts valid settings", () => {
    expect(validateSettings(settingsFixture)).toEqual({});
  });

  it("points at the wrong fields", () => {
    const errors = validateSettings({
      ...settingsFixture,
      business: { ...settingsFixture.business, displayName: " ", email: "nope" },
      email: { ...settingsFixture.email, autoReminders: true, reminderDays: [] },
    });
    expect(Object.keys(errors).sort()).toEqual([
      "business.displayName",
      "business.email",
      "email.reminderDays",
    ]);
  });

  it("puts server problems on the field, also inside lists and addresses", () => {
    expect(
      serverFieldErrors({ "email.reminderDays.0": "Too big", "business.address.city": "Too long" }),
    ).toEqual({ "email.reminderDays": "Too big", "business.address.city": "Too long" });
  });
});
