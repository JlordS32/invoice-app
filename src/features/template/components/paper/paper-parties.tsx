import type { InvoiceDetail, Party, TemplateSettings } from "@shared/contract";
import { fmtDate, fmtTaxId } from "@/lib/format";
import { PAPER_INK } from "../../utils/contrast";
import { DENSITY_SPEC } from "../../utils/canvas-style";
import { PaperLabel, PaperNumber } from "./paper-text";

interface PaperPartiesProps {
  invoice: InvoiceDetail;
  cfg: TemplateSettings;
}

export function PaperParties({ invoice, cfg }: PaperPartiesProps) {
  const { sender, client } = invoice;
  const legalName = sender.legalName && sender.legalName !== sender.name ? sender.legalName : null;
  return (
    <section
      className="grid gap-8 px-11"
      style={{
        gridTemplateColumns: cfg.showDates
          ? "minmax(0,1fr) minmax(0,1fr) 118px"
          : "minmax(0,1fr) minmax(0,1fr)",
        paddingTop: DENSITY_SPEC[cfg.density].sectionGap,
      }}
    >
      <PartyBlock
        label="From"
        party={sender}
        legalName={legalName}
        website={sender.website}
        currency={invoice.currency}
      />
      <PartyBlock label="Bill to" party={client} currency={invoice.currency} />
      {cfg.showDates && (
        <div className="flex flex-col gap-2.5">
          <DateRow label="Issued" value={fmtDate(invoice.createdAt)} />
          <DateRow label="Due" value={fmtDate(invoice.paymentDue)} />
        </div>
      )}
    </section>
  );
}

interface PartyBlockProps {
  label: string;
  party: Party;
  currency: InvoiceDetail["currency"];
  legalName?: string | null;
  website?: string | null;
}

function PartyBlock({ label, party, currency, legalName, website }: PartyBlockProps) {
  const { address } = party;
  const lines = [
    legalName,
    party.taxId && fmtTaxId(party.taxId, address.country, currency),
    address.street,
    [address.city, address.postCode].filter(Boolean).join(" "),
    address.country,
    party.email,
    party.phone,
    website,
  ].filter((line): line is string => Boolean(line));
  return (
    <div className="min-w-0 [overflow-wrap:anywhere]">
      <PaperLabel>{label}</PaperLabel>
      <div
        className="mb-0.5 text-[13px] leading-snug font-semibold"
        style={{ fontFamily: "var(--paper-h-font)" }}
      >
        {party.name}
      </div>
      {lines.map((line, index) => (
        <div key={index} className="text-[11.5px]" style={{ color: PAPER_INK.body }}>
          {line}
        </div>
      ))}
    </div>
  );
}

function DateRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <PaperLabel className="mb-0.5">{label}</PaperLabel>
      <PaperNumber className="text-[12.5px] font-medium">{value}</PaperNumber>
    </div>
  );
}
