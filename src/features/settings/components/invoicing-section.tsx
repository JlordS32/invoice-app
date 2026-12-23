import { FieldGrid, NumberField, SwitchField, TextAreaField, TextField } from "@/components/form";
import type { SettingsFormApi } from "../types/form";
import { nextInvoiceNumber } from "../utils/next-number";
import { switchTax } from "../utils/tax-choice";
import { SettingsCard } from "./settings-card";

export function InvoicingSection({ draft, errors, update }: SettingsFormApi) {
  const { invoicing, business } = draft;

  return (
    <>
      <SettingsCard
        title="Invoice numbers"
        hint="A draft gets the next number when you send it or mark it as sent. Numbers are never reused."
      >
        <FieldGrid className="lg:grid-cols-3">
          <TextField
            label="Number prefix"
            mono
            value={invoicing.prefix}
            error={errors["invoicing.prefix"]}
            onChange={(prefix) => update("invoicing", { prefix })}
          />
          <NumberField
            label="Next number"
            required
            whole
            value={invoicing.nextNumber}
            error={errors["invoicing.nextNumber"]}
            onChange={(nextNumber) => update("invoicing", { nextNumber })}
          />
          <NumberField
            label="Digits"
            required
            whole
            hint="Fills the front with zeros."
            value={invoicing.padding}
            error={errors["invoicing.padding"]}
            onChange={(padding) => update("invoicing", { padding })}
          />
        </FieldGrid>
        <p className="text-sm text-muted-foreground">
          Your next invoice will be{" "}
          <output className="font-mono font-medium text-foreground">
            {nextInvoiceNumber(invoicing)}
          </output>
        </p>
      </SettingsCard>

      <SettingsCard title="Tax" hint="Added on top of your prices on new invoices.">
        <SwitchField
          label="I am registered for tax"
          hint="Turn this on if you charge GST, VAT or sales tax."
          checked={invoicing.taxRegistered}
          onChange={(taxRegistered) =>
            update("invoicing", switchTax(taxRegistered, invoicing, business.currency))
          }
        />
        {invoicing.taxRegistered && (
          <FieldGrid>
            <TextField
              label="Tax name"
              required
              hint="Such as GST or VAT."
              value={invoicing.taxLabel}
              error={errors["invoicing.taxLabel"]}
              onChange={(taxLabel) => update("invoicing", { taxLabel })}
            />
            <NumberField
              label="Tax rate"
              required
              suffix="%"
              value={invoicing.taxRate}
              error={errors["invoicing.taxRate"]}
              onChange={(taxRate) => update("invoicing", { taxRate })}
            />
          </FieldGrid>
        )}
      </SettingsCard>

      <SettingsCard title="New invoices" hint="You can still change these on each invoice.">
        <FieldGrid>
          <NumberField
            label="Payment terms"
            required
            whole
            suffix="days"
            hint="How long clients have to pay. Use 0 for due on the day."
            value={invoicing.paymentTerms}
            error={errors["invoicing.paymentTerms"]}
            onChange={(paymentTerms) => update("invoicing", { paymentTerms })}
          />
          <TextAreaField
            label="Default notes"
            wide
            hint="Printed near the bottom of new invoices."
            textarea={{ rows: 4 }}
            value={invoicing.notes}
            error={errors["invoicing.notes"]}
            onChange={(notes) => update("invoicing", { notes })}
          />
        </FieldGrid>
      </SettingsCard>
    </>
  );
}
