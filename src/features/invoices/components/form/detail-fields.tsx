import { FieldGrid, TextField } from "@/components/form";
import { DESCRIPTION_FIELD } from "../../constants/form";
import type { FieldErrors, InvoiceForm } from "../../types/billing-form";
import { changeDueDate, changeIssueDate, changeTerms } from "../../utils/invoice-form";
import { FormSection } from "../shared/section";
import { TermsField } from "./terms-field";

interface DetailFieldsProps {
  form: InvoiceForm;
  errors: FieldErrors;
  onPatch: (changes: Partial<InvoiceForm>) => void;
}

export function DetailFields({ form, errors, onPatch }: DetailFieldsProps) {
  return (
    <FormSection title="Details">
      <FieldGrid>
        <TextField
          label="What is this invoice for"
          wide
          required
          value={form.description}
          error={errors.description}
          input={{ name: DESCRIPTION_FIELD, placeholder: "For example: website refresh" }}
          onChange={(description) => onPatch({ description })}
        />
        <TextField
          label="Invoice date"
          required
          value={form.createdAt}
          error={errors.createdAt}
          input={{ type: "date" }}
          onChange={(value) => onPatch(changeIssueDate(form, value))}
        />
        <TextField
          label="Due date"
          required
          value={form.paymentDue}
          error={errors.paymentDue}
          input={{ type: "date", min: form.createdAt || undefined }}
          onChange={(value) => onPatch(changeDueDate(form, value))}
        />
        <TermsField
          value={form.paymentTerms}
          error={errors.paymentTerms}
          onChange={(value) => onPatch(changeTerms(form, value))}
        />
      </FieldGrid>
    </FormSection>
  );
}
