import type { ReactNode } from "react";
import type { ClientDto } from "@shared/contract";
import { useClientTaxLabel } from "../hooks/use-client-tax-label";
import { Panel } from "./panel";

const LINK_CLASS = "text-primary underline-offset-4 hover:underline wrap-anywhere";

export function ClientSidePanel({ client }: { client: ClientDto }) {
  const { street, city, postCode, country } = client.address;
  const taxLabel = useClientTaxLabel(country);
  const addressLines = [street, [city, postCode].filter(Boolean).join(" "), country].filter(Boolean);

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Contact">
        <dl className="flex flex-col gap-3 px-5 py-4 text-sm">
          <Row label="Email">
            {client.email && (
              <a href={`mailto:${client.email}`} className={LINK_CLASS}>
                {client.email}
              </a>
            )}
          </Row>
          <Row label="Phone">
            {client.phone && (
              <a href={`tel:${client.phone.replace(/[^+\d]/g, "")}`} className={LINK_CLASS}>
                {client.phone}
              </a>
            )}
          </Row>
          <Row label="Address">
            {addressLines.length > 0 && addressLines.map((line) => <div key={line}>{line}</div>)}
          </Row>
          <Row label={taxLabel}>{client.taxId}</Row>
        </dl>
      </Panel>
      <Panel title="Private notes">
        <p className="px-5 py-4 text-sm whitespace-pre-wrap text-ink-2 wrap-anywhere">
          {client.notes ?? "No notes."}
        </p>
      </Panel>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="wrap-anywhere">{children || <span className="text-muted-foreground">-</span>}</dd>
    </div>
  );
}
