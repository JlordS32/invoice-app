import type { Client } from "../types/client";

interface ClientSidePanelProps {
  client: Client;
}

export function ClientSidePanel({ client }: ClientSidePanelProps) {
  const hasAddress = Boolean(client.address.street || client.address.city);

  return (
    <aside className="flex flex-col gap-4">
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <header className="border-b border-border px-5 py-4">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
            CONTACT
          </span>
        </header>
        <dl className="grid grid-cols-[88px_1fr] gap-x-4 gap-y-3 px-5 py-4 text-sm">
          <dt className="font-mono text-[11px] tracking-wider text-muted-foreground">
            EMAIL
          </dt>
          <dd>
            {client.email ? (
              <a
                href={`mailto:${client.email}`}
                className="text-primary underline-offset-4 hover:underline"
              >
                {client.email}
              </a>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </dd>
          <dt className="font-mono text-[11px] tracking-wider text-muted-foreground">
            PHONE
          </dt>
          <dd>
            {client.phone ? (
              <span className="font-mono tabular-nums">{client.phone}</span>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </dd>
          <dt className="font-mono text-[11px] tracking-wider text-muted-foreground">
            ADDRESS
          </dt>
          <dd>
            {hasAddress ? (
              <>
                {client.address.street && <div>{client.address.street}</div>}
                <div>
                  {[client.address.city, client.address.postCode]
                    .filter(Boolean)
                    .join(" ")}
                </div>
                {client.address.country && (
                  <div className="text-muted-foreground">{client.address.country}</div>
                )}
              </>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </dd>
        </dl>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <header className="border-b border-border px-5 py-4">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
            NOTES
          </span>
        </header>
        <div className="px-5 py-6 text-sm text-muted-foreground">
          No notes yet.
        </div>
      </section>
    </aside>
  );
}
