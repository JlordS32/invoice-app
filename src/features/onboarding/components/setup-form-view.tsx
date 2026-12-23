import { useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Settings } from "@shared/contract";
import {
  FieldGrid,
  focusFirstError,
  NumberField,
  SelectField,
  SwitchField,
  TextField,
} from "@/components/form";
import { Button } from "@/components/ui/button";
import {
  CURRENCY_OPTIONS,
  nextInvoiceNumber,
  TIMEZONE_OPTIONS,
  useSaveSettings,
} from "@/features/settings";
import { bankLabels, isAustralianBank } from "@/lib/bank-labels";
import { fieldErrorsOf, showApiError } from "@/lib/api-error";
import { missingSenderDetails } from "@/lib/sender-details";
import {
  startSetupForm,
  toSetupErrors,
  toSetupPatch,
  validateSetup,
  withCurrency,
  type SetupErrors,
  type SetupForm,
} from "../utils/setup-form";

const HINT_MS = 15_000;

interface SetupFormViewProps {
  settings: Settings;
  onBack: () => void;
}

export function SetupFormView({ settings, onBack }: SetupFormViewProps) {
  const [form, setForm] = useState(() => startSetupForm(settings));
  const [errors, setErrors] = useState<SetupErrors>({});
  const save = useSaveSettings();
  const navigate = useNavigate();
  const { country } = settings.business.address;
  const labels = bankLabels(country, form.currency);

  const set = <K extends keyof SetupForm>(field: K, value: SetupForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };
  const bind = <K extends keyof SetupForm>(field: K) => ({
    value: form[field],
    error: errors[field],
    onChange: (value: SetupForm[K]) => set(field, value),
  });

  const reject = (found: SetupErrors) => {
    setErrors(found);
    focusFirstError();
  };

  const submit = async () => {
    const found = validateSetup(form);
    if (Object.keys(found).length > 0) return reject(found);
    try {
      await save.mutateAsync(toSetupPatch(form));
      const missing = missingSenderDetails(settings.business);
      toast.success("You are ready to send your first invoice", {
        ...(missing && {
          description: `Your ${missing} not on your invoices yet.`,
          action: { label: "Add in Settings", onClick: () => navigate("/settings?tab=business") },
          duration: HINT_MS,
        }),
      });
    } catch (error) {
      reject(toSetupErrors(fieldErrorsOf(error)));
      showApiError(error);
    }
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div>
        <h1 className="text-[30px] leading-tight font-medium tracking-tight">Set up your business</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Skip anything you don't have at hand. You can change all of this later in Settings.
        </p>
      </div>

      <Group title="The basics">
        <FieldGrid>
          <TextField label="Business name" required input={{ autoFocus: true }} {...bind("displayName")} />
          <TextField label="Your name" {...bind("ownerName")} />
          <SelectField
            label="Currency"
            options={CURRENCY_OPTIONS}
            {...bind("currency")}
            onChange={(currency) => setForm((prev) => withCurrency(prev, currency))}
          />
          <SelectField label="Time zone" options={TIMEZONE_OPTIONS} {...bind("timezone")} />
        </FieldGrid>
      </Group>

      <Group title="Tax" note="Optional">
        <SwitchField
          label="I am registered for tax"
          hint="Turn this on if you charge GST, VAT or sales tax."
          checked={form.taxRegistered}
          onChange={(value) => set("taxRegistered", value)}
        />
        <FieldGrid>
          <TextField label="Tax ID" hint="Such as an ABN or VAT number." mono {...bind("taxId")} />
          {form.taxRegistered && (
            <div className="grid grid-cols-2 gap-4">
              <TextField label="Tax name" required {...bind("taxLabel")} />
              <NumberField label="Tax rate" required suffix="%" {...bind("taxRate")} />
            </div>
          )}
        </FieldGrid>
      </Group>

      <Group title="How clients pay you" note="Optional. Prints on your invoices.">
        <FieldGrid>
          <TextField label={labels.accountName} {...bind("accountName")} />
          <TextField label={labels.bankName} {...bind("bankName")} />
          <TextField label={labels.bsb} mono {...bind("bsb")} />
          <TextField label={labels.accountNumber} mono {...bind("accountNumber")} />
          {!isAustralianBank(country, form.currency) && (
            <TextField label={labels.swift} mono {...bind("swift")} />
          )}
        </FieldGrid>
      </Group>

      <Group title="Invoice numbers" note="Already sent invoices elsewhere? Carry on from there.">
        <FieldGrid>
          <TextField label="Prefix" mono {...bind("prefix")} />
          <NumberField label="First number" required whole {...bind("nextNumber")} />
        </FieldGrid>
        <p className="text-sm text-muted-foreground">
          Your first invoice will be{" "}
          <output className="font-mono font-medium text-foreground">
            {nextInvoiceNumber({ ...settings.invoicing, ...form })}
          </output>
        </p>
      </Group>

      <div className="flex flex-wrap justify-between gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onBack} busy={save.isPending}>
          <ArrowLeft aria-hidden />
          Back
        </Button>
        <Button type="submit" busy={save.isPending}>
          {save.isPending ? "Saving..." : "Finish setup"}
        </Button>
      </div>
    </form>
  );
}

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {note && <p className="text-sm text-muted-foreground">{note}</p>}
      </div>
      {children}
    </section>
  );
}
