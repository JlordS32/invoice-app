import type { ReactNode } from "react";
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
  if (invoice.status === "paid") return <PaidSummary invoice={invoice} cfg={cfg} />;
  const amount = isVoid ? invoice.total : invoice.amountDue;
  return (
    <SummaryRow>
      <LeadFact
        label={isVoid ? "Total" : "Amount due"}
        value={`${fmtMoney(amount, currency)} ${currency}`}
        isQuiet={isVoid}
      />
      {cfg.showDates && (
        <>
          <Fact label="Due date" value={fmtDate(invoice.paymentDue)} isMain />
          <Fact label="Issued" value={fmtDate(invoice.createdAt)} />
        </>
      )}
    </SummaryRow>
  );
}

function PaidSummary({ invoice, cfg }: PaperSummaryProps) {
  const { currency, paidOn } = invoice;
  return (
    <SummaryRow>
      <LeadFact label="Paid" value={paidOn ? fmtDate(paidOn) : "In full"} />
      <Fact label="Total" value={`${fmtMoney(invoice.total, currency)} ${currency}`} isMain />
      {cfg.showDates && <Fact label="Issued" value={fmtDate(invoice.createdAt)} />}
    </SummaryRow>
  );
}

function SummaryRow({ children }: { children: ReactNode }) {
  return (
    <section
      className="mx-11 mt-5 flex break-inside-avoid items-end gap-x-10 pb-4"
      style={{ borderBottom: `1px solid ${PAPER_INK.rule}` }}
    >
      {children}
    </section>
  );
}

interface LeadFactProps {
  label: string;
  value: string;
  isQuiet?: boolean;
}

function LeadFact({ label, value, isQuiet = false }: LeadFactProps) {
  return (
    <div className="shrink-0 whitespace-nowrap">
      <PaperLabel>{label}</PaperLabel>
      <PaperNumber
        color={isQuiet ? PAPER_INK.strong : "var(--paper-accent-text)"}
        className="text-[22px] leading-tight font-bold tracking-tight"
      >
        {value}
      </PaperNumber>
    </div>
  );
}

function Fact({ label, value, isMain = false }: { label: string; value: string; isMain?: boolean }) {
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
