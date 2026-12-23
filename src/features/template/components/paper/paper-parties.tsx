import type { InvoiceDetail, Party, TemplateSettings } from "@shared/contract";
import { fmtTaxId } from "@/lib/format";
import { PAPER_INK } from "../../utils/contrast";
import { spacingOf } from "../../utils/paper-spacing";
import { PaperLabel } from "./paper-text";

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
        gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)",
        paddingTop: spacingOf(cfg).sectionGap,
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
    [[address.city, address.postCode].filter(Boolean).join(" "), address.country]
      .filter(Boolean)
      .join(", "),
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
