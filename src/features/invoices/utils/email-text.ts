import type { EmailSettings, InvoiceDetail, Settings } from "@shared/contract";
import { fmtDate, fmtMoney } from "@/lib/format";

export type EmailKind = "send" | "remind";

const NUMBER_PLACEHOLDER = "{number}";
export const READABLE_NUMBER = "(number)";

const TEMPLATE_KEYS: Record<EmailKind, { subject: keyof EmailSettings; body: keyof EmailSettings }> =
  {
    send: { subject: "subject", body: "body" },
    remind: { subject: "reminderSubject", body: "reminderBody" },
  };

const paidText = ({ paidOn }: InvoiceDetail) => ({
  subject: "Copy of invoice {number} from {business}",
  body: [
    "Hi {client},",
    "Here is a copy of invoice {number} for {description}.",
    `Total: {total}\n${paidOn ? `Paid in full: ${fmtDate(paidOn)}` : "Paid in full"}`,
    "There is nothing more to pay.",
    "Thank you,\n{business}",
  ].join("\n\n"),
});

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
  const business = settings.business.displayName || settings.business.legalName;
  const keys = TEMPLATE_KEYS[kind];
  const text =
    invoice.status === "paid"
      ? paidText(invoice)
      : { subject: String(settings.email[keys.subject]), body: String(settings.email[keys.body]) };
  return {
    subject: fillEmailText(text.subject, invoice, business),
    body: fillEmailText(text.body, invoice, business),
  };
};

export const readableNumber = (text: string): string =>
  text.replaceAll(NUMBER_PLACEHOLDER, READABLE_NUMBER);

export const withNumber = (text: string, number: string | null): string =>
  readableNumber(text).replaceAll(READABLE_NUMBER, number ?? NUMBER_PLACEHOLDER);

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
