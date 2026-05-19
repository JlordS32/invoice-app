import type { Invoice, InvoiceAddress } from "../types/invoice";

interface InvoiceAddressesProps {
  invoice: Invoice;
}

export function InvoiceAddresses({ invoice }: InvoiceAddressesProps) {
  return (
    <div className="grid gap-7 md:grid-cols-3">
      <AddressBlock eyebrow="FROM" name="Olivia Park Studio" address={invoice.senderAddress} />
      <AddressBlock
        eyebrow="BILL TO"
        name={invoice.clientName || "-"}
        address={invoice.clientAddress}
      />
      <div className="flex flex-col gap-2">
        <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
          SENT TO
        </span>
        <div className="text-[15px] font-medium">{invoice.clientEmail || "-"}</div>
        <div className="text-[13px] leading-relaxed text-muted-foreground">
          Delivered · viewed 2 days ago
        </div>
      </div>
    </div>
  );
}

function AddressBlock({
  eyebrow,
  name,
  address,
}: {
  eyebrow: string;
  name: string;
  address: InvoiceAddress;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
        {eyebrow}
      </span>
      <div className="text-[15px] font-medium">{name}</div>
      <div className="text-[13px] leading-relaxed text-muted-foreground">
        {address.street && <>{address.street}<br /></>}
        {(address.city || address.postCode) && (
          <>
            {[address.city, address.postCode].filter(Boolean).join(", ")}
            <br />
          </>
        )}
        {address.country}
      </div>
    </div>
  );
}
