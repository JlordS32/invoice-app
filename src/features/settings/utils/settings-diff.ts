import type { SettingsPatch } from "@shared/contract";
import type { SaveDiff } from "@/components/data-table";
import { FIELD_LABELS, SECTION_TITLES, type DraftSection } from "../constants/labels";
import type { SettingsDraft } from "../types/form";

interface FieldChange {
  section: DraftSection;
  field: string;
  before: unknown;
  after: unknown;
}

const EMPTY = "(empty)";

const isSame = (a: unknown, b: unknown) =>
  Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b);

export const listChanges = (saved: SettingsDraft, draft: SettingsDraft): FieldChange[] =>
  (Object.keys(FIELD_LABELS) as DraftSection[]).flatMap((section) => {
    const before = saved[section] as unknown as Record<string, unknown>;
    const after = draft[section] as unknown as Record<string, unknown>;
    return Object.keys(FIELD_LABELS[section])
      .filter((field) => !isSame(before[field], after[field]))
      .map((field) => ({ section, field, before: before[field], after: after[field] }));
  });

const printValue = (field: string, value: unknown): string => {
  if (field === "logo") return value ? "Image" : "None";
  if (typeof value === "boolean") return value ? "On" : "Off";
  if (Array.isArray(value)) return value.length > 0 ? value.join(", ") : EMPTY;
  if (typeof value === "number") return Number.isNaN(value) ? EMPTY : String(value);
  if (value !== null && typeof value === "object") {
    return Object.values(value).filter(Boolean).join(", ") || EMPTY;
  }
  return String(value ?? "") || EMPTY;
};

export const toSaveDiffs = (changes: FieldChange[], labels = FIELD_LABELS): SaveDiff[] =>
  changes.map(({ section, field, before, after }) => ({
    section: SECTION_TITLES[section],
    label: (labels[section] as Record<string, string>)[field],
    before: printValue(field, before),
    after: field === "logo" && before && after ? "New image" : printValue(field, after),
  }));

export const toSettingsPatch = (changes: FieldChange[]): SettingsPatch => {
  const patch: Record<string, Record<string, unknown>> = {};
  for (const { section, field, after } of changes) {
    patch[section] = { ...patch[section], [field]: after };
  }
  return patch as SettingsPatch;
};

export const rebaseDraft = (
  base: SettingsDraft,
  draft: SettingsDraft,
  latest: SettingsDraft,
): SettingsDraft => {
  const edits = toSettingsPatch(listChanges(base, draft));
  return {
    business: { ...latest.business, ...edits.business },
    banking: { ...latest.banking, ...edits.banking },
    invoicing: { ...latest.invoicing, ...edits.invoicing },
    email: { ...latest.email, ...edits.email },
  } as SettingsDraft;
};
