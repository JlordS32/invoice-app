import type { BankingSettings, InvoiceDetail, TemplateSettings } from "@shared/contract";
import { bankLabels } from "@/lib/bank-labels";
import { spacingOf } from "../../utils/paper-spacing";
import { PAPER_INK } from "../../utils/contrast";
import { PaperLabel, PaperNumber } from "./paper-text";

interface PaperFooterProps {
  cfg: TemplateSettings;
  invoice: InvoiceDetail;
  banking: BankingSettings;
  signatory: string;
}

const BANK_ROWS: (keyof BankingSettings)[] = [
  "accountName",
  "bankName",
  "bsb",
  "accountNumber",
  "payId",
  "swift",
];

export function PaperFooter({ cfg, invoice, banking, signatory }: PaperFooterProps) {
  const gap = spacingOf(cfg).sectionGap;
  const isPayable = invoice.status !== "void" && invoice.status !== "paid";
  return (
    <footer className="flow-root px-11 pb-6 print:pb-2" style={{ paddingTop: gap }}>
      {cfg.showBank && isPayable && (
        <BankBlock banking={banking} invoice={invoice} />
      )}
      {cfg.showNotes && invoice.notes && (
        <div className="mb-4 break-inside-avoid">
          <PaperLabel className="[break-after:avoid]">Notes</PaperLabel>
          <p
            className="text-[11.5px] leading-[1.6] [overflow-wrap:anywhere] whitespace-pre-line"
            style={{ color: PAPER_INK.body }}
          >
            {invoice.notes}
          </p>
        </div>
      )}
      <ClosingLine cfg={cfg} signatory={signatory} />
    </footer>
  );
}

function BankBlock({ banking, invoice }: { banking: BankingSettings; invoice: InvoiceDetail }) {
  const { sender, currency, number: reference } = invoice;
  const labels = bankLabels(sender.address.country, currency);
  const rows = BANK_ROWS.map((key) => ({ label: labels[key], value: banking[key]?.trim() })).filter(
    (row) => row.value,
  );
  if (rows.length === 0) return null;
  if (reference) rows.push({ label: "Reference", value: reference });
  return (
    <div
      className="mb-4 break-inside-avoid rounded-md px-4 pt-3.5 pb-4"
      style={{ border: `1px solid ${PAPER_INK.rule}` }}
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

function ClosingLine({ cfg, signatory }: { cfg: TemplateSettings; signatory: string }) {
  if (!cfg.footerNote && !cfg.showSignature) return null;
  return (
    <div
      className="flex break-inside-avoid items-end justify-between gap-6 pt-3.5 [break-before:avoid]"
      style={{ borderTop: `1px solid ${PAPER_INK.rule}` }}
    >
      <p
        className="min-w-0 flex-1 text-[12.5px] italic [overflow-wrap:anywhere] whitespace-pre-line"
        style={{ fontFamily: "var(--paper-h-font)", color: PAPER_INK.body }}
      >
        {cfg.footerNote}
      </p>
      {cfg.showSignature && (
        <div className="w-[220px] shrink-0">
          <div className="mb-1.5 h-8" style={{ borderBottom: `1px solid ${PAPER_INK.strong}` }} />
          <div className="text-[10px] [overflow-wrap:anywhere]" style={{ color: PAPER_INK.label }}>
            Signed{signatory ? ` by ${signatory}` : ""}
          </div>
        </div>
      )}
    </div>
  );
}
