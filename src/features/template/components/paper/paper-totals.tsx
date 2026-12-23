import type { InvoiceDetail } from "@shared/contract";
import { fmtMoney } from "@/lib/format";
import { PAPER_INK } from "../../utils/contrast";
import { PaperNumber } from "./paper-text";

export function PaperTotals({ invoice }: { invoice: InvoiceDetail }) {
  const { currency } = invoice;
  const hasSteps = invoice.discountAmount > 0 || invoice.taxRate > 0;
  const isVoid = invoice.status === "void";
  const hasPayments = invoice.amountPaid > 0;
  return (
    <section className="flex break-inside-avoid justify-end px-11 pt-4 [break-before:avoid]">
      <div className="flex w-[330px] flex-col gap-1.5">
        {hasSteps && <Row label="Subtotal" value={fmtMoney(invoice.subtotal, currency)} />}
        {invoice.discountAmount > 0 && (
          <Row
            label={`Discount (${invoice.discountPercent}%)`}
            value={fmtMoney(-invoice.discountAmount, currency)}
          />
        )}
        {invoice.taxRate > 0 && (
          <Row
            label={`${invoice.taxLabel} (${invoice.taxRate}%)`}
            value={fmtMoney(invoice.taxAmount, currency)}
          />
        )}
        <Row
          label="Total"
          value={`${fmtMoney(invoice.total, currency)} ${currency}`}
          strong
          big={!hasPayments}
          isQuiet={isVoid}
        />
        {hasPayments && (
          <Row label="Amount paid" value={fmtMoney(-invoice.amountPaid, currency)} />
        )}
        {hasPayments && !isVoid && (
          <Row
            label="Balance due"
            value={`${fmtMoney(invoice.amountDue, currency)} ${currency}`}
            strong
            big
          />
        )}
      </div>
    </section>
  );
}

interface RowProps {
  label: string;
  value: string;
  strong?: boolean;
  big?: boolean;
  isQuiet?: boolean;
}

function Row({ label, value, strong = false, big = false, isQuiet = false }: RowProps) {
  return (
    <div
      className="flex items-baseline justify-between gap-4 text-[12px]"
      style={{
        color: strong ? PAPER_INK.strong : PAPER_INK.body,
        borderTop: strong ? `1px solid ${PAPER_INK.strong}` : undefined,
        paddingTop: strong ? "8px" : undefined,
        fontWeight: strong ? 600 : 400,
      }}
    >
      <span className="[overflow-wrap:anywhere]">{label}</span>
      <span
        className={big ? "shrink-0 text-[17px] font-bold" : "shrink-0"}
        style={{ color: big && !isQuiet ? "var(--paper-accent-text)" : undefined }}
      >
        <PaperNumber>{value}</PaperNumber>
      </span>
    </div>
  );
}
