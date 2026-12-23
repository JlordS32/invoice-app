import type { EmailSettings, InvoiceDetail, Settings } from "@shared/contract";
import { fmtDate, fmtMoney } from "@/lib/format";

export type EmailKind = "send" | "remind";

export const NUMBER_PLACEHOLDER = "{number}";

const TEMPLATE_KEYS: Record<EmailKind, { subject: keyof EmailSettings; body: keyof EmailSettings }> =
  {
    send: { subject: "subject", body: "body" },
    remind: { subject: "reminderSubject", body: "reminderBody" },
  };

export const fillEmailText = (
  text: string,
  invoice: InvoiceDetail,
  businessName: string,
): string => {
  const values: Record<string, string> = {
    client: invoice.client.name,
    description: invoice.description,
    total: fmtMoney(invoice.total, invoice.currency),
    due: fmtMoney(invoice.amountDue, invoice.currency),
    dueDate: fmtDate(invoice.paymentDue),
    business: businessName,
  };
  if (invoice.number) values.number = invoice.number;
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.hasOwn(values, key) ? values[key] : match,
  );
};

export const buildEmail = (kind: EmailKind, invoice: InvoiceDetail, settings: Settings) => {
  const keys = TEMPLATE_KEYS[kind];
  const business = settings.business.displayName || settings.business.legalName;
  const fill = (key: keyof EmailSettings) =>
    fillEmailText(String(settings.email[key]), invoice, business);
  return { subject: fill(keys.subject), body: fill(keys.body) };
};

export const withNumber = (text: string, number: string | null): string =>
  number ? text.replaceAll(NUMBER_PLACEHOLDER, number) : text;

export const mailtoUrl = (mail: { to: string; cc: string; subject: string; body: string }) => {
  const query = [
    ["cc", mail.cc],
    ["subject", mail.subject],
    ["body", mail.body.replace(/\r?\n/g, "\r\n")],
  ]
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");
  const to = encodeURIComponent(mail.to).replaceAll("%40", "@").replaceAll("%2C", ",");
  return `mailto:${to}?${query}`;
};
