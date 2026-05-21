import type { SaveDiff } from "@/components/data-table";
import type { SettingsDraft } from "../types/settings";

type Scalar = string | number | boolean | null;

type FieldDictionary = Record<string, string | Record<string, string>>;

const PROFILE_LABELS: FieldDictionary = {
  name: "Your name",
  email: "Your email",
};

const BUSINESS_LABELS: FieldDictionary = {
  displayName: "Display name",
  legalEntity: "Legal entity",
  taxId: "ABN",
  email: "Email",
  phone: "Phone",
  website: "Website",
  address: "Address",
  currency: "Default currency",
  gstRegistered: "GST registered",
};

const BANKING_PRIMARY_LABELS: Record<string, string> = {
  accountName: "Account holder",
  bankName: "Bank name",
  accountNumber: "Account number",
  bsb: "BSB",
  swift: "SWIFT / BIC",
  currency: "Bank currency",
  payIdType: "PayID type",
  payId: "PayID",
};

const BANKING_TAX_LABELS: Record<string, string> = {
  defaultTaxRate: "Default tax rate",
  lateFeePercent: "Late fee",
  gracePeriodDays: "Grace period",
};

const BANKING_LABELS: FieldDictionary = {
  primary: BANKING_PRIMARY_LABELS,
  taxAndFees: BANKING_TAX_LABELS,
};

const DEFAULTS_LABELS: FieldDictionary = {
  numberFormat: "Number format",
  nextNumber: "Next number",
  defaultTerms: "Default terms",
  reminderCadence: "Reminder cadence",
  defaultNotes: "Default notes",
};

const EMAIL_LABELS: FieldDictionary = {
  primaryProvider: "Primary sender",
  replyTo: "Reply-to",
  attachPdf: "Attach invoice as PDF",
  bccSelf: "BCC myself",
  trackOpens: "Track when a client opens",
  subject: "Email subject",
  body: "Email body",
  signature: "Email signature",
};

const SECTION_LABELS: Record<keyof SettingsDraft, string> = {
  profile: "Profile",
  business: "Business",
  banking: "Banking",
  defaults: "Invoicing defaults",
  email: "Email",
};

const SECTION_DICTIONARIES: Record<keyof SettingsDraft, FieldDictionary> = {
  profile: PROFILE_LABELS,
  business: BUSINESS_LABELS,
  banking: BANKING_LABELS,
  defaults: DEFAULTS_LABELS,
  email: EMAIL_LABELS,
};

function formatScalar(value: Scalar): string {
  if (typeof value === "boolean") return value ? "On" : "Off";
  if (value === null || value === undefined) return "(empty)";
  if (typeof value === "string") return value.length === 0 ? "(empty)" : value;
  return String(value);
}

function isScalar(value: unknown): value is Scalar {
  return (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  );
}

function diffSection(
  section: string,
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  labels: FieldDictionary,
  out: SaveDiff[],
): void {
  for (const key of Object.keys(labels)) {
    const labelEntry = labels[key];
    const prev = before?.[key];
    const next = after?.[key];

    if (typeof labelEntry === "string") {
      if (!isScalar(prev) || !isScalar(next)) continue;
      if (prev === next) continue;
      out.push({
        section,
        label: labelEntry,
        before: formatScalar(prev),
        after: formatScalar(next),
      });
    } else {
      const prevObj = (prev ?? {}) as Record<string, unknown>;
      const nextObj = (next ?? {}) as Record<string, unknown>;
      for (const subKey of Object.keys(labelEntry)) {
        const subPrev = prevObj[subKey];
        const subNext = nextObj[subKey];
        if (!isScalar(subPrev) || !isScalar(subNext)) continue;
        if (subPrev === subNext) continue;
        out.push({
          section,
          label: labelEntry[subKey],
          before: formatScalar(subPrev),
          after: formatScalar(subNext),
        });
      }
    }
  }
}

export function buildSettingsDiffs(
  persisted: SettingsDraft,
  draft: SettingsDraft,
): SaveDiff[] {
  const diffs: SaveDiff[] = [];
  for (const sectionKey of Object.keys(SECTION_LABELS) as Array<keyof SettingsDraft>) {
    diffSection(
      SECTION_LABELS[sectionKey],
      persisted[sectionKey] as unknown as Record<string, unknown>,
      draft[sectionKey] as unknown as Record<string, unknown>,
      SECTION_DICTIONARIES[sectionKey],
      diffs,
    );
  }
  return diffs;
}
