import type { InvoiceSummary } from "@shared/contract";
import { SectionCard } from "@/components/cards/section-card";
import { LIST_LIMIT } from "../constants/overview";
import { InvoiceLine } from "./invoice-line";
import { SeeAll } from "./see-all";

interface InvoiceListCardProps {
  eyebrow: string;
  title: string;
  empty: string;
  seeAllTo: string;
  seeAllLabel: string;
  invoices: InvoiceSummary[];
  noteOf: (invoice: InvoiceSummary) => string;
}

export function InvoiceListCard({
  eyebrow,
  title,
  empty,
  seeAllTo,
  seeAllLabel,
  invoices,
  noteOf,
}: InvoiceListCardProps) {
  return (
    <SectionCard
      eyebrow={eyebrow}
      title={title}
      action={invoices.length > 0 && <SeeAll to={seeAllTo} label={seeAllLabel} />}
    >
      {invoices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul>
          {invoices.slice(0, LIST_LIMIT).map((invoice) => (
            <InvoiceLine
              key={invoice.id}
              invoice={invoice}
              amount={invoice.status === "draft" ? invoice.total : invoice.amountDue}
              note={noteOf(invoice)}
            />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
