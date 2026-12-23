import type { Currency } from "@shared/contract";
import { FieldGrid, TextAreaField, TextField } from "@/components/form";
import type { BillingForm, FieldErrors } from "../../types/billing-form";
import { previewItems, previewTotals, toBillingBody } from "../../utils/billing-form";
import { FormSection } from "../shared/section";
import { TotalsList } from "../shared/totals-list";
import { ItemsField } from "./items-field";

interface MoneyFieldsProps {
  form: BillingForm;
  errors: FieldErrors;
  currency: Currency;
  taxLabel: string;
  hasTax: boolean;
  onPatch: (changes: Partial<BillingForm>) => void;
}

export function MoneyFields(props: MoneyFieldsProps) {
  const { form, errors, currency, taxLabel, hasTax, onPatch } = props;
  const { discountPercent, taxRate } = toBillingBody(form);
  return (
    <>
      <FormSection title="Lines">
        <ItemsField
          items={form.items}
          errors={errors}
          currency={currency}
          tax={{ label: taxLabel, rate: taxRate }}
          onChange={(items) => onPatch({ items })}
        />
      </FormSection>
      <FormSection title="Totals">
        <FieldGrid className="grid-cols-2">
          <TextField
            label="Discount %"
            mono
            value={form.discountPercent}
            error={errors.discountPercent}
            input={{ inputMode: "decimal", autoComplete: "off" }}
            onChange={(value) => onPatch({ discountPercent: value })}
          />
          {hasTax && (
            <TextField
              label={`${taxLabel} %`}
              mono
              value={form.taxRate}
              error={errors.taxRate}
              input={{ inputMode: "decimal", autoComplete: "off" }}
              onChange={(value) => onPatch({ taxRate: value })}
            />
          )}
        </FieldGrid>
        <div className="rounded-xl bg-surface-sunken p-4">
          <TotalsList
            invoice={{
              ...previewTotals(form),
              items: previewItems(form),
              currency,
              discountPercent,
              taxRate,
              taxLabel,
            }}
          />
        </div>
      </FormSection>
      <FormSection title="Notes">
        <TextAreaField
          label="Notes on the invoice"
          value={form.notes}
          error={errors.notes}
          textarea={{ rows: 3 }}
          onChange={(notes) => onPatch({ notes })}
        />
      </FormSection>
    </>
  );
}
