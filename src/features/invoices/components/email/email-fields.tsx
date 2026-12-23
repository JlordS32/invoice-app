import type { InvoiceDetail, Settings, SystemInfo } from "@shared/contract";
import { SwitchField, TextAreaField, TextField } from "@/components/form";
import type { FieldErrors } from "../../types/billing-form";
import type { EmailForm } from "../../utils/email-form";
import { NUMBER_PLACEHOLDER } from "../../utils/email-text";

interface EmailFieldsProps {
  invoice: InvoiceDetail;
  settings: Settings;
  system: SystemInfo;
  form: EmailForm;
  errors: FieldErrors;
  onPatch: (changes: Partial<EmailForm>) => void;
}

export function EmailFields(props: EmailFieldsProps) {
  const { invoice, settings, system, form, errors, onPatch } = props;
  const canEmail = system.email.configured;
  const canAttach = system.pdf.available;
  const hasPlaceholder = `${form.subject}${form.body}`.includes(NUMBER_PLACEHOLDER);
  return (
    <div className="flex flex-col gap-4">
      <TextField
        label="To"
        required
        value={form.to}
        error={errors.to}
        hint={invoice.client.email ? undefined : "This client has no email saved."}
        input={{ inputMode: "email", autoComplete: "off" }}
        onChange={(to) => onPatch({ to })}
      />
      <TextField
        label="Copy to"
        value={form.cc}
        error={errors.cc}
        hint={
          canEmail && settings.email.bccSelf
            ? "You also get a copy yourself."
            : "Optional. Separate addresses with commas."
        }
        input={{ inputMode: "email", autoComplete: "off" }}
        onChange={(cc) => onPatch({ cc })}
      />
      <TextField
        label="Subject"
        required
        value={form.subject}
        error={errors.subject}
        onChange={(subject) => onPatch({ subject })}
      />
      <TextAreaField
        label="Message"
        required
        value={form.body}
        error={errors.body}
        hint={
          !invoice.number && hasPlaceholder
            ? `Keep ${NUMBER_PLACEHOLDER} as it is. The invoice number goes there when you send.`
            : undefined
        }
        textarea={{ rows: 10 }}
        onChange={(body) => onPatch({ body })}
      />
      {canEmail && canAttach && (
        <SwitchField
          label="Attach the PDF"
          checked={form.attachPdf}
          onChange={(attachPdf) => onPatch({ attachPdf })}
        />
      )}
      {canEmail && !canAttach && (
        <p className="text-[13px] text-muted-foreground">
          No PDF can be attached: this computer has no Chrome or Edge to make one.
        </p>
      )}
    </div>
  );
}
