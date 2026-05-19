import { cn } from "@/lib/utils";
import { fmtDate, fmtMoney } from "../utils/format";
import { buildDueLabel, isLate } from "../utils/due-label";
import type { Invoice } from "../types/invoice";

interface InvoiceMetaBlockProps {
  invoice: Invoice;
}

interface MetaCell {
  eyebrow: string;
  value: string;
  sub: string;
  mono?: boolean;
  subDanger?: boolean;
}

export function InvoiceMetaBlock({ invoice }: InvoiceMetaBlockProps) {
  const cells: MetaCell[] = [
    {
      eyebrow: "INVOICE NO.",
      value: `#${invoice.id}`,
      sub: invoice.description || "-",
      mono: true,
    },
    {
      eyebrow: "ISSUED",
      value: fmtDate(invoice.createdAt),
      sub: `Net ${invoice.paymentTerms} days`,
    },
    {
      eyebrow: "PAYMENT DUE",
      value: fmtDate(invoice.paymentDue),
      sub: buildDueLabel(invoice, { longForm: true }),
      subDanger: isLate(invoice),
    },
    {
      eyebrow: "AMOUNT",
      value: fmtMoney(invoice.total),
      sub: "USD",
    },
  ];

  return (
    <div className="grid gap-7 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
      {cells.map((c) => (
        <MetaItem key={c.eyebrow} cell={c} />
      ))}
    </div>
  );
}

function MetaItem({ cell }: { cell: MetaCell }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
        {cell.eyebrow}
      </span>
      <div
        className={cn(
          "text-[20px] font-medium leading-tight tracking-tight tabular-nums",
          cell.mono && "font-mono",
        )}
      >
        {cell.value}
      </div>
      <span
        className={cn(
          "text-[13px] text-muted-foreground",
          cell.subDanger && "font-medium text-status-overdue",
        )}
      >
        {cell.sub}
      </span>
    </div>
  );
}
