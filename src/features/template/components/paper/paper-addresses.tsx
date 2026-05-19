import { fmtDate } from "@/features/invoices/utils/format";
import type { Invoice } from "@/features/invoices/types/invoice";
import { DENSITY_SPEC } from "../../utils/canvas-style";
import type { TemplateConfig } from "../../types/template";

interface PaperAddressesProps {
  invoice: Invoice;
  cfg: TemplateConfig;
}

export function PaperAddresses({ invoice, cfg }: PaperAddressesProps) {
  const density = DENSITY_SPEC[cfg.density];
  const gridCols = cfg.showDates ? "1fr 1fr auto" : "1fr 1fr";

  return (
    <section
      className="grid gap-8 px-11"
      style={{ gridTemplateColumns: gridCols, paddingTop: density.addressPadTop }}
    >
      <AddressBlock label="From" name="Park Studio Pty Ltd" addr={invoice.senderAddress} />
      <AddressBlock
        label="Bill to"
        name={invoice.clientName}
        addr={invoice.clientAddress}
        email={invoice.clientEmail}
        align={cfg.showDates ? "left" : "right"}
      />
      {cfg.showDates && (
        <div className="flex min-w-[110px] flex-col gap-2.5">
          <DateRow label="Issued" value={fmtDate(invoice.createdAt)} />
          <DateRow label="Due" value={fmtDate(invoice.paymentDue)} />
          <DateRow label="Terms" value={`Net ${invoice.paymentTerms} days`} />
        </div>
      )}
    </section>
  );
}

function AddressBlock({
  label,
  name,
  addr,
  email,
  align = "left",
}: {
  label: string;
  name: string;
  addr: Invoice["clientAddress"];
  email?: string;
  align?: "left" | "right";
}) {
  return (
    <div className={align === "right" ? "max-w-[320px] justify-self-end text-right" : ""}>
      <MiniLabel>{label}</MiniLabel>
      <div
        className="mb-1 text-[13px] font-semibold tracking-tight"
        style={{ color: "#18181B", fontFamily: "var(--paper-h-font)" }}
      >
        {name}
      </div>
      <div className="text-[11.5px] leading-[1.55]" style={{ color: "#3F3F46" }}>
        {addr.street && (
          <>
            {addr.street}
            <br />
          </>
        )}
        {[addr.city, addr.postCode].filter(Boolean).join(" ")}
        <br />
        {addr.country}
      </div>
      {email && (
        <div className="mt-1.5 text-[11px]" style={{ color: "#71717A" }}>
          {email}
        </div>
      )}
    </div>
  );
}

function DateRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <MiniLabel>{label}</MiniLabel>
      <div
        className="text-[12.5px] font-medium"
        style={{ color: "#18181B", fontFamily: "var(--paper-num-font)" }}
      >
        {value}
      </div>
    </div>
  );
}

function MiniLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="mb-1.5 text-[9px] tracking-[0.16em] uppercase"
      style={{
        fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace',
        color: "#8E8E97",
      }}
    >
      {children}
    </div>
  );
}
