import type { BankingSettings } from "@shared/contract";
import { FieldGrid, TextField } from "@/components/form";
import { bankLabels, isAustralianBank } from "@/lib/bank-labels";
import type { SettingsFormApi } from "../types/form";
import { SettingsCard } from "./settings-card";

const HINTS: Partial<Record<keyof BankingSettings, string>> = {
  accountNumber: "Printed in full on invoices so clients can pay you.",
  swift: "Only needed for payments from other countries.",
  payId: "An email, phone number or ABN that clients can pay to.",
};

const MONO_FIELDS = new Set<keyof BankingSettings>(["bsb", "accountNumber", "swift"]);

export function BankingSection({ draft, errors, update }: SettingsFormApi) {
  const { address, currency } = draft.business;
  const labels = bankLabels(address.country, currency);
  const hasPayId = isAustralianBank(address.country, currency) || draft.banking.payId !== "";
  const fields = (Object.keys(labels) as (keyof BankingSettings)[]).filter(
    (field) => field !== "payId" || hasPayId,
  );
  return (
    <SettingsCard
      title="How clients pay you"
      hint="These details print in full on your invoices. Leave a field blank to leave it off."
    >
      <FieldGrid>
        {fields.map((field) => (
          <TextField
            key={field}
            label={labels[field]}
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
