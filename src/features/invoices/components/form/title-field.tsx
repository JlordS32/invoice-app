import { TextField } from "@/components/form";
import { DESCRIPTION_FIELD } from "../../constants/form";
import type { BillingForm } from "../../types/billing-form";
import { titleFrom } from "../../utils/item-rows";

interface TitleFieldProps {
  form: BillingForm;
  error?: string;
  onChange: (description: string) => void;
}

const EXAMPLE = "For example: website refresh";
const EMPTY_HINT = "Optional. Left empty, it takes the name of the first item.";

export function TitleField({ form, error, onChange }: TitleFieldProps) {
  return (
    <TextField
      label="Invoice title"
      wide
      value={form.description}
      error={error}
      hint={form.description.trim() ? undefined : EMPTY_HINT}
      input={{ name: DESCRIPTION_FIELD, placeholder: titleFrom(form.items) || EXAMPLE }}
      onChange={onChange}
    />
  );
}
