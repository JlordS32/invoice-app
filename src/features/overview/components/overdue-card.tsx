import { useState } from "react";
import { CircleCheck } from "lucide-react";
import type { InvoiceSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { Button } from "@/components/ui/button";
import { InvoiceEmailDrawer, RecordPaymentDialog } from "@/features/invoices";
import { daysBetween } from "@/lib/date";
import { LIST_LIMIT } from "../constants/overview";
import { InvoiceLine } from "./invoice-line";
import { SeeAll } from "./see-all";

interface OverdueCardProps {
  invoices: InvoiceSummary[];
  today: string;
}

const lateNote = (days: number) => `${days} ${days === 1 ? "day" : "days"} late`;

export function OverdueCard({ invoices, today }: OverdueCardProps) {
  const [paying, setPaying] = useState<InvoiceSummary | null>(null);
  const [emailing, setEmailing] = useState<InvoiceSummary | null>(null);
  const isClear = invoices.length === 0;

  return (
    <SectionCard
      title={
        isClear
          ? "Nothing is overdue"
          : `${invoices.length} ${invoices.length === 1 ? "invoice is" : "invoices are"} late`
      }
      tone={isClear ? "ok" : "danger"}
      action={
        isClear ? (
          <CircleCheck className="size-5 text-status-paid-fg" aria-hidden />
        ) : (
          <SeeAll to="/invoices?status=overdue" label="See all overdue invoices" />
        )
      }
    >
      {isClear ? (
        <p className="text-sm text-ink-2">No unpaid invoice is past its due date.</p>
      ) : (
        <ul className="@container">
          {invoices.slice(0, LIST_LIMIT).map((invoice) => (
            <InvoiceLine
              key={invoice.id}
              invoice={invoice}
              amount={invoice.amountDue}
              note={lateNote(daysBetween(invoice.paymentDue, today))}
              late
              actions={
                <>
                  <Button size="sm" variant="outline" onClick={() => setEmailing(invoice)}>
                    {invoice.sentAt === null ? "Finish sending" : "Send reminder"}
                    <span className="sr-only"> for {invoice.number}</span>
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setPaying(invoice)}>
                    Record payment
                    <span className="sr-only"> for {invoice.number}</span>
                  </Button>
                </>
              }
            />
          ))}
        </ul>
      )}
      {paying && <RecordPaymentDialog invoice={paying} open onClose={() => setPaying(null)} />}
      {emailing && (
        <InvoiceEmailDrawer
          invoiceId={emailing.id}
          kind={emailing.sentAt === null ? "send" : "remind"}
          open
          onClose={() => setEmailing(null)}
        />
      )}
    </SectionCard>
  );
}
