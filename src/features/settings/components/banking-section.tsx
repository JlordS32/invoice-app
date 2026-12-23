import type { BankingSettings } from "@shared/contract";
import { FieldGrid, TextField } from "@/components/form";
import { FIELD_LABELS } from "../constants/labels";
import type { SettingsFormApi } from "../types/form";
import { SettingsCard } from "./settings-card";

const HINTS: Partial<Record<keyof BankingSettings, string>> = {
  bsb: "Or the sort code or routing number for your bank.",
  accountNumber: "Printed in full on invoices so clients can pay you.",
  swift: "Only needed for payments from other countries.",
  payId: "An email, phone number or ABN that clients can pay to.",
};

const MONO_FIELDS = new Set<keyof BankingSettings>(["bsb", "accountNumber", "swift"]);
const FIELDS = Object.keys(FIELD_LABELS.banking) as (keyof BankingSettings)[];

export function BankingSection({ draft, errors, update }: SettingsFormApi) {
  return (
    <SettingsCard
      title="How clients pay you"
      hint="These details print in full on your invoices. Leave a field blank to leave it off."
    >
      <FieldGrid>
        {FIELDS.map((field) => (
          <TextField
            key={field}
            label={FIELD_LABELS.banking[field]}
            hint={HINTS[field]}
            mono={MONO_FIELDS.has(field)}
            input={{ autoComplete: "off" }}
            value={draft.banking[field]}
            error={errors[`banking.${field}`]}
            onChange={(value) => update("banking", { [field]: value })}
          />
        ))}
      </FieldGrid>
    </SettingsCard>
  );
}
