import type { ReactNode } from "react";
import { FieldGrid, TextAreaField, TextField } from "@/components/form";
import { useClientTaxLabel } from "../hooks/use-client-tax-label";
import { useNameHint } from "../hooks/use-name-hint";
import type { ClientForm, ClientFormErrors } from "../utils/client-form";

interface ClientFormFieldsProps {
  form: ClientForm;
  ownId?: string;
  errors: ClientFormErrors;
  onChange: (field: keyof ClientForm, value: string) => void;
}

export function ClientFormFields({ form, ownId, errors, onChange }: ClientFormFieldsProps) {
  const nameHint = useNameHint(form.name, ownId);
  const taxLabel = useClientTaxLabel(form.country);
  const bind = (field: keyof ClientForm) => ({
    value: form[field],
    error: errors[field],
    onChange: (value: string) => onChange(field, value),
  });

  return (
    <div className="flex flex-col gap-8">
      <FormSection title="Contact">
        <TextField
          label="Name"
          required
          wide
          hint={nameHint}
          input={{ autoFocus: true }}
          {...bind("name")}
        />
        <TextField
          label="Email"
          hint="Where invoices are sent."
          input={{ type: "email" }}
          {...bind("email")}
        />
        <TextField label="Phone" input={{ type: "tel" }} {...bind("phone")} />
      </FormSection>
      <FormSection title="Billing address">
        <TextField label="Street address" wide {...bind("street")} />
        <TextField label="City" {...bind("city")} />
        <TextField label="State and post code" {...bind("postCode")} />
        <TextField label="Country" {...bind("country")} />
        <TextField
          label={taxLabel}
          hint="Printed on their invoices."
          mono
          {...bind("taxId")}
        />
      </FormSection>
      <FormSection title="Private notes">
        <TextAreaField
          label="Notes"
          wide
          hint="Only you see these."
          textarea={{ rows: 4 }}
          {...bind("notes")}
        />
      </FormSection>
    </div>
  );
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="font-mono text-[12px] font-semibold tracking-[0.12em] text-primary uppercase">
        {title}
      </h3>
      <FieldGrid>{children}</FieldGrid>
    </section>
  );
}
