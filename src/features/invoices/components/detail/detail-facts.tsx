import type { Currency, InvoiceDetail, Party } from "@shared/contract";
import { FitText } from "@/components/fit-text";
import { useSystem } from "@/features/system";
import { dayInZone } from "@/lib/date";
import { fmtDate, fmtMoney, fmtTaxId } from "@/lib/format";
import { cn } from "@/lib/utils";
import { dueLabel, termsLabel } from "../../utils/due-label";

const VALUE_SIZE_PX = 20;
const EYEBROW = "font-mono text-[11px] tracking-wider text-muted-foreground uppercase";

export function DetailFacts({ invoice }: { invoice: InvoiceDetail }) {
  const { data: system } = useSystem();
  const isLate = invoice.status === "overdue";
  const closed = invoice.status === "paid" || invoice.status === "void";
  const amount = closed || invoice.status === "draft" ? invoice.total : invoice.amountDue;
  const amountLabel = closed || invoice.status === "draft" ? "Total" : "Owed to you";
  return (
    <dl className="grid gap-x-7 gap-y-6 sm:grid-cols-3">
      <Fact label="Invoice date" value={fmtDate(invoice.createdAt)} note={termsLabel(invoice.paymentTerms)} />
      <Fact
        label="Due"
        value={fmtDate(invoice.paymentDue)}
        note={dueLabel(invoice, system?.today)}
        danger={isLate}
      />
      <Fact
        label={amountLabel}
        value={fmtMoney(amount, invoice.currency)}
        note={
          amount === invoice.total
            ? invoice.currency
            : `${invoice.currency}, of ${fmtMoney(invoice.total, invoice.currency)}`
        }
      />
    </dl>
  );
}

interface FactProps {
  label: string;
  value: string;
  note: string;
  danger?: boolean;
}

function Fact({ label, value, note, danger = false }: FactProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <dt className={EYEBROW}>{label}</dt>
      <dd className="leading-tight font-medium tracking-tight tabular-nums">
        <FitText text={value} maxSize={VALUE_SIZE_PX} />
      </dd>
      <dd
        className={cn(
          "text-[13px] text-muted-foreground",
          danger && "font-medium text-status-overdue-fg",
        )}
      >
        {note}
      </dd>
    </div>
  );
}

const partyLines = ({ taxId, address, email, phone }: Party, currency: Currency) => [
  taxId && fmtTaxId(taxId, address.country, currency),
  address.street,
  [address.city, address.postCode].filter(Boolean).join(" "),
  address.country,
  email,
  phone,
];

export function DetailParties({ invoice }: { invoice: InvoiceDetail }) {
  const { data: system } = useSystem();
  const emailed =
    invoice.emailedAt && system
      ? `Emailed ${fmtDate(dayInZone(invoice.emailedAt, system.timezone))}`
      : null;
  const reminded =
    invoice.lastReminderAt && system
      ? `Last reminder ${fmtDate(dayInZone(invoice.lastReminderAt, system.timezone))}`
      : null;
  return (
    <div className="grid gap-7 sm:grid-cols-2">
      <PartyLines label="From" name={invoice.sender.name || "Not set"} lines={partyLines(invoice.sender, invoice.currency)} />
      <PartyLines
        label="Bill to"
        name={invoice.client.name}
        lines={[...partyLines(invoice.client, invoice.currency), emailed, reminded]}
      />
    </div>
  );
}

function PartyLines({ label, name, lines }: { label: string; name: string; lines: (string | null)[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 wrap-anywhere">
      <span className={EYEBROW}>{label}</span>
      <div className="text-[15px] font-medium">{name}</div>
      <div className="text-[13px] leading-relaxed text-ink-2">
        {lines.filter(Boolean).map((line, index) => (
          <div key={index}>{line}</div>
        ))}
      </div>
    </div>
  );
}
