import { FieldGrid, SelectField, TextField } from "@/components/form";
import { useReportSummary } from "@/features/reports";
import { taxIdLabel } from "@/lib/region";
import { CURRENCY_OPTIONS, TIMEZONE_OPTIONS } from "../constants/options";
import type { SettingsFormApi } from "../types/form";
import { LogoField } from "./logo-field";
import { SettingsCard } from "./settings-card";

const useCurrencyLocked = () => {
  const { data } = useReportSummary();
  return data?.statuses.some((s) => s.status !== "draft" && s.count > 0) ?? false;
};

export function BusinessSection({ draft, errors, update }: SettingsFormApi) {
  const { business } = draft;
  const currencyLocked = useCurrencyLocked();

  const text = (field: "ownerName" | "displayName" | "legalName" | "taxId" | "email" | "phone" | "website") => ({
    value: business[field],
    error: errors[`business.${field}`],
    onChange: (value: string) => update("business", { [field]: value }),
  });
  const address = (field: keyof typeof business.address) => ({
    value: business.address[field],
    error: errors[`business.address.${field}`],
    onChange: (value: string) =>
      update("business", { address: { ...business.address, [field]: value } }),
  });

  return (
    <>
      <SettingsCard title="Your business" hint="This appears on every invoice you send.">
        <LogoField
          logo={business.logo}
          businessName={business.displayName}
          serverError={errors["business.logo"]}
          onChange={(logo) => update("business", { logo })}
        />
        <FieldGrid>
          <TextField label="Business name" required {...text("displayName")} />
          <TextField
            label="Legal name"
            hint="Only if it differs from your business name."
            {...text("legalName")}
          />
          <TextField
            label="Your name"
            hint="Used to greet you and to sign invoices."
            {...text("ownerName")}
          />
          <TextField
            label={taxIdLabel(business.address.country, business.currency)}
            hint="Shown on your invoices."
            mono
            {...text("taxId")}
          />
        </FieldGrid>
      </SettingsCard>

      <SettingsCard title="Contact and address" hint="Shown as the sender on your invoices.">
        <FieldGrid>
          <TextField label="Email" input={{ type: "email" }} {...text("email")} />
          <TextField label="Phone" input={{ type: "tel" }} {...text("phone")} />
          <TextField label="Website" wide {...text("website")} />
          <TextField label="Street address" wide {...address("street")} />
          <TextField label="City" {...address("city")} />
          <TextField label="State and post code" {...address("postCode")} />
          <TextField label="Country" {...address("country")} />
        </FieldGrid>
      </SettingsCard>

      <SettingsCard title="Region" hint="Decides how money and dates work across the app.">
        <FieldGrid>
          <SelectField
            label="Currency"
            value={business.currency}
            options={CURRENCY_OPTIONS}
            disabled={currencyLocked}
            error={errors["business.currency"]}
            hint={
              currencyLocked
                ? "Locked, because you have already issued invoices in this currency."
                : "Choose carefully. It is locked once you issue your first invoice."
            }
            onChange={(currency) => update("business", { currency })}
          />
          <SelectField
            label="Time zone"
            value={business.timezone}
            options={TIMEZONE_OPTIONS}
            error={errors["business.timezone"]}
            hint="Decides when an invoice becomes overdue."
            onChange={(timezone) => update("business", { timezone })}
          />
        </FieldGrid>
      </SettingsCard>
    </>
  );
}
