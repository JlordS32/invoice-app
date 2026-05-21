export type Currency = "AUD" | "NZD" | "USD" | "EUR" | "GBP";
export type GstStatus = "yes" | "no";

export interface ProfileSettings {
  name: string;
  email: string;
}

export interface BusinessSettings {
  displayName: string;
  legalEntity: string;
  taxId: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  currency: Currency;
  gstRegistered: GstStatus;
}

export type PayIdType = "Email" | "Mobile" | "ABN";

export interface BankingPrimary {
  accountName: string;
  bankName: string;
  accountNumber: string;
  bsb: string;
  swift: string;
  currency: Currency;
  payIdType: PayIdType;
  payId: string;
}

export interface TaxAndFees {
  defaultTaxRate: string;
  lateFeePercent: string;
  gracePeriodDays: string;
}

export interface BankingSettings {
  primary: BankingPrimary;
  taxAndFees: TaxAndFees;
}

export type NumberFormat = "INV-YYYY-####" | "YYYY-MM-####" | "####" | "Custom";
export type NetTerms = "1" | "7" | "14" | "30";
export type ReminderCadence = "0" | "1" | "3" | "custom";

export interface DefaultsSettings {
  numberFormat: NumberFormat;
  nextNumber: string;
  defaultTerms: NetTerms;
  reminderCadence: ReminderCadence;
  defaultNotes: string;
}

export type MailProviderId = "google" | "yahoo";

export interface MailConnection {
  id: MailProviderId;
  name: string;
  mark: string;
  color: string;
  connected: boolean;
  email: string;
  connectedAt: string;
  scopes: string[];
}

export interface EmailSettings {
  connections: Record<MailProviderId, MailConnection>;
  primaryProvider: MailProviderId | null;
  replyTo: string;
  attachPdf: boolean;
  bccSelf: boolean;
  trackOpens: boolean;
  subject: string;
  body: string;
  signature: string;
}

export interface SettingsDraft {
  profile: ProfileSettings;
  business: BusinessSettings;
  banking: BankingSettings;
  defaults: DefaultsSettings;
  email: EmailSettings;
}
