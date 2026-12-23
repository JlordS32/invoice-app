import type { BankingSettings, InvoiceDetail, TemplateSettings } from "@shared/contract";
import { bankLabels } from "@/lib/bank-labels";
import { PAPER_INK } from "../../utils/contrast";
import { spacingOf } from "../../utils/paper-spacing";
import { PaperLabel, PaperNumber } from "./paper-text";

interface PaperPaymentProps {
  cfg: TemplateSettings;
  invoice: InvoiceDetail;
  banking: BankingSettings;
}

const BANK_ROWS: (keyof BankingSettings)[] = [
  "accountName",
  "bankName",
  "bsb",
  "accountNumber",
  "payId",
  "swift",
];

export function PaperPayment({ cfg, invoice, banking }: PaperPaymentProps) {
  const { sender, currency, number: reference } = invoice;
  const labels = bankLabels(sender.address.country, currency);
  const rows = BANK_ROWS.map((key) => ({ label: labels[key], value: banking[key]?.trim() })).filter(
    (row) => row.value,
  );
  const isPayable = invoice.status !== "void" && invoice.status !== "paid";
  if (!cfg.showBank || !isPayable || rows.length === 0) return null;
  if (reference) rows.push({ label: "Reference", value: reference });
  return (
    <div
      className="break-inside-avoid rounded-md px-4 pt-3.5 pb-4"
      style={{ border: `1px solid ${PAPER_INK.rule}`, marginTop: spacingOf(cfg).sectionGap }}
    >
      <PaperLabel className="mb-2.5">Payment details</PaperLabel>
      <dl className="grid grid-cols-3 gap-x-5 gap-y-2.5">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0">
            <dt className="text-[10px]" style={{ color: PAPER_INK.label }}>
              {row.label}
            </dt>
            <dd className="text-[12px] font-medium">
              <PaperNumber>{row.value}</PaperNumber>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
