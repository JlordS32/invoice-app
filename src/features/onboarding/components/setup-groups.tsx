import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { Currency } from "@shared/contract";
import { FieldGrid, TextField } from "@/components/form";
import { bankLabels, isAustralianBank } from "@/lib/bank-labels";
import { cn } from "@/lib/utils";
import { CONTACT_FIELDS, type SetupErrors, type SetupForm } from "../utils/setup-form";

type TextKey = {
  [K in keyof SetupForm]: SetupForm[K] extends string ? (string extends SetupForm[K] ? K : never) : never;
}[keyof SetupForm];

type BindText = (field: TextKey) => {
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

interface ContactGroupProps {
  form: SetupForm;
  errors: SetupErrors;
  bind: BindText;
}

export function ContactGroup({ form, errors, bind }: ContactGroupProps) {
  const [wantsOpen, setWantsOpen] = useState(() => CONTACT_FIELDS.some((field) => form[field]));
  const isOpen = wantsOpen || CONTACT_FIELDS.some((field) => errors[field]);
  return (
    <section className="rounded-2xl border border-border bg-card">
      <h2>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setWantsOpen(!isOpen)}
          className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl p-5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-6"
        >
          <span>
            <span className="block text-base font-semibold tracking-tight">
              Your email and address
            </span>
            <span className="block text-sm text-muted-foreground">
              Optional. Prints on your invoices.
            </span>
          </span>
          <ChevronDown
            aria-hidden
            className={cn("size-4 shrink-0 text-muted-foreground transition", isOpen && "rotate-180")}
          />
        </button>
      </h2>
      {isOpen && (
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <FieldGrid>
            <TextField label="Business email" wide input={{ type: "email" }} {...bind("email")} />
            <TextField label="Street address" wide {...bind("street")} />
            <TextField label="City" {...bind("city")} />
            <TextField label="State and post code" {...bind("postCode")} />
            <TextField label="Country" {...bind("country")} />
          </FieldGrid>
        </div>
      )}
    </section>
  );
}

interface PaymentGroupProps {
  currency: Currency;
  country: string;
  bind: BindText;
}

export function PaymentGroup({ currency, country, bind }: PaymentGroupProps) {
  const labels = bankLabels(country, currency);
  return (
    <Group title="How clients pay you" note="Optional. Prints on your invoices.">
      <FieldGrid>
        <TextField label={labels.accountName} {...bind("accountName")} />
        <TextField label={labels.bankName} {...bind("bankName")} />
        <TextField label={labels.bsb} mono {...bind("bsb")} />
        <TextField label={labels.accountNumber} mono {...bind("accountNumber")} />
        {!isAustralianBank(country, currency) && (
          <TextField label={labels.swift} mono {...bind("swift")} />
        )}
      </FieldGrid>
    </Group>
  );
}

export function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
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
