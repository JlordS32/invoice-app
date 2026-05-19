import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BANK_CURRENCY_OPTIONS, PAYID_TYPES } from "../constants/settings";
import { useBankingSettings } from "../hooks/use-settings";
import type {
  BankingPrimary,
  BankingSettings,
  Currency,
  PayIdType,
  TaxAndFees,
} from "../types/settings";
import { InputWithSuffix } from "./input-with-suffix";
import { SecurityBanner } from "./security-banner";
import { SettingsCard } from "./settings-card";
import { FieldGrid, SettingsField } from "./settings-field";
import { SettingsFormFooter } from "./settings-form-footer";

export function BankingSection() {
  const { value, setValue, reset } = useBankingSettings();

  const updatePrimary = <K extends keyof BankingPrimary>(key: K, next: BankingPrimary[K]) =>
    setValue((prev: BankingSettings) => ({ ...prev, primary: { ...prev.primary, [key]: next } }));

  const updateTax = <K extends keyof TaxAndFees>(key: K, next: TaxAndFees[K]) =>
    setValue((prev: BankingSettings) => ({
      ...prev,
      taxAndFees: { ...prev.taxAndFees, [key]: next },
    }));

  return (
    <div className="flex flex-col gap-4">
      <SecurityBanner
        title="Bank details are encrypted at rest"
        description="Account numbers are masked in the UI and only the last 4 digits are shown to your clients on the invoice PDF."
      />

      <SettingsCard
        title="Primary bank account"
        hint="Shown by default on AUD invoices."
        footer={<SettingsFormFooter onDiscard={reset} status="Last verified · 12 May 2026" />}
      >
        <FieldGrid>
          <SettingsField label="Account holder" wide>
            <Input
              value={value.primary.accountName}
              onChange={(e) => updatePrimary("accountName", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Bank name">
            <Input
              value={value.primary.bankName}
              onChange={(e) => updatePrimary("bankName", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Currency">
            <Select
              value={value.primary.currency}
              onValueChange={(v) => updatePrimary("currency", v as Currency)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BANK_CURRENCY_OPTIONS.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingsField>
          <SettingsField label="BSB" hint="6 digits, e.g. 062-001">
            <Input
              className="font-mono"
              value={value.primary.bsb}
              onChange={(e) => updatePrimary("bsb", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="Account number" hint="Encrypted">
            <Input
              value={value.primary.accountNumber}
              onChange={(e) => updatePrimary("accountNumber", e.target.value)}
            />
          </SettingsField>
          <SettingsField label="SWIFT / BIC" hint="For international wires">
            <Input
              className="font-mono"
              value={value.primary.swift}
              onChange={(e) => updatePrimary("swift", e.target.value)}
            />
          </SettingsField>
        </FieldGrid>

        <Separator className="bg-hairline" />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_2fr]">
          <div>
            <div className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
              PayID
            </div>
            <h4 className="mt-1 text-sm font-medium">Faster payments via PayID</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              Customers can pay you instantly using a memorable PayID instead of BSB & Account.
            </p>
          </div>
          <FieldGrid>
            <SettingsField label="PayID type">
              <Select
                value={value.primary.payIdType}
                onValueChange={(v) => updatePrimary("payIdType", v as PayIdType)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYID_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SettingsField>
            <SettingsField label="PayID">
              <Input
                value={value.primary.payId}
                onChange={(e) => updatePrimary("payId", e.target.value)}
              />
            </SettingsField>
          </FieldGrid>
        </div>
      </SettingsCard>

      <SettingsCard title="Tax & late fees" hint="Applied to new invoices unless overridden.">
        <FieldGrid className="sm:grid-cols-3">
          <SettingsField label="Default tax rate" hint="VAT / Sales tax">
            <InputWithSuffix
              value={value.taxAndFees.defaultTaxRate}
              onChange={(v) => updateTax("defaultTaxRate", v)}
              suffix="%"
            />
          </SettingsField>
          <SettingsField label="Late fee" hint="Per month, after due date">
            <InputWithSuffix
              value={value.taxAndFees.lateFeePercent}
              onChange={(v) => updateTax("lateFeePercent", v)}
              suffix="%"
            />
          </SettingsField>
          <SettingsField label="Grace period" hint="Before late fees apply">
            <InputWithSuffix
              value={value.taxAndFees.gracePeriodDays}
              onChange={(v) => updateTax("gracePeriodDays", v)}
              suffix="days"
            />
          </SettingsField>
        </FieldGrid>
      </SettingsCard>
    </div>
  );
}
