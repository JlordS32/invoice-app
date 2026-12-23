import type { InvoiceDetail, TemplateSettings } from "@shared/contract";
import { fmtDate, fmtMoney } from "@/lib/format";
import { PAPER_INK } from "../../utils/contrast";
import { PaperLabel, PaperNumber } from "./paper-text";

interface PaperSummaryProps {
  invoice: InvoiceDetail;
  cfg: TemplateSettings;
}

export function PaperSummary({ invoice, cfg }: PaperSummaryProps) {
  const { currency } = invoice;
  const isVoid = invoice.status === "void";
  const amount = isVoid ? invoice.total : invoice.amountDue;
  return (
    <section
      className="mx-11 mt-6 flex break-inside-avoid items-end gap-x-10 pb-4"
      style={{ borderBottom: `1px solid ${PAPER_INK.rule}` }}
    >
      <div className="min-w-0">
        <PaperLabel>{isVoid ? "Total" : "Amount due"}</PaperLabel>
        <PaperNumber
          color={isVoid ? PAPER_INK.strong : "var(--paper-accent-text)"}
          className="text-[22px] leading-tight font-bold tracking-tight"
        >
          {fmtMoney(amount, currency)} {currency}
        </PaperNumber>
      </div>
      {cfg.showDates && (
        <>
          <DateFact label="Due date" value={fmtDate(invoice.paymentDue)} isMain />
          <DateFact label="Issued" value={fmtDate(invoice.createdAt)} />
        </>
      )}
    </section>
  );
}

function DateFact({ label, value, isMain = false }: { label: string; value: string; isMain?: boolean }) {
  return (
    <div className="shrink-0">
      <PaperLabel>{label}</PaperLabel>
      <PaperNumber
        className={
          isMain
            ? "text-[16px] leading-[1.7] font-semibold"
            : "text-[12.5px] leading-[2.1] font-medium"
        }
      >
        {value}
      </PaperNumber>
    </div>
  );
}
