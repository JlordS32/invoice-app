import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import type { ClientDto, Currency, InvoiceSummary } from "@shared/contract";
import { RowCheck } from "@/components/data-table";
import { StatusPill } from "@/components/status-pill";
import { fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { formatRegion } from "../utils/region";
import { ClientAvatar } from "./client-avatar";

interface ClientCardProps {
  client: ClientDto;
  currency: Currency;
  recent: InvoiceSummary[];
  selected: boolean;
  onToggleSelect: () => void;
}

export function ClientCard({ client, currency, recent, selected, onToggleSelect }: ClientCardProps) {
  const { stats } = client;
  const region = formatRegion(client.address);
  return (
    <article
      className={cn(
        "relative flex min-w-0 flex-col gap-3.5 rounded-[14px] border bg-card p-5 transition-all focus-within:border-ring hover:shadow-card-md",
        selected ? "border-primary shadow-[0_0_0_1px_var(--primary)]" : "border-border",
      )}
    >
      <header className="flex items-center gap-3">
        <ClientAvatar name={client.name} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[14px] font-medium">
            <Link
              to={`/clients/${client.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-[14px] focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
            >
              {client.name}
            </Link>
          </h2>
          <p className="truncate text-[12px] text-muted-foreground">
            {client.email ?? "No email"}
          </p>
        </div>
        <div className="relative z-10">
          <RowCheck
            checked={selected}
            onToggle={onToggleSelect}
            ariaLabel={`Select ${client.name}`}
          />
        </div>
      </header>

      <dl className="flex flex-col gap-1.5 border-y border-border py-3">
        <Figure label="Invoiced">{fmtMoney(stats.invoiced, currency)}</Figure>
        <Figure label="Owed to you" danger={stats.outstanding > 0}>
          {fmtMoney(stats.outstanding, currency)}
        </Figure>
        <Figure label="Invoices">{stats.invoiceCount}</Figure>
      </dl>

      {region && (
        <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{region}</span>
        </p>
      )}
      <RecentInvoices invoices={recent} />
    </article>
  );
}

function Figure({ label, danger, children }: { label: string; danger?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "min-w-0 text-right font-mono text-[14px] font-medium tabular-nums wrap-anywhere",
          danger && "text-status-overdue-fg",
        )}
      >
        {children}
      </dd>
    </div>
  );
}

function RecentInvoices({ invoices }: { invoices: InvoiceSummary[] }) {
  if (invoices.length === 0) return null;
  return (
    <ul aria-label="Latest invoices" className="relative z-10 -mx-2 mt-auto flex flex-col">
      {invoices.map((invoice) => (
        <li key={invoice.id}>
          <Link
            to={`/invoices/${invoice.id}`}
            className="flex min-h-8 items-center gap-2.5 rounded-md px-2 text-[13px] text-muted-foreground hover:bg-surface-hover hover:text-foreground pointer-coarse:min-h-11"
          >
            <span className="shrink-0 font-mono text-xs">{invoice.number ?? "Draft"}</span>
            <span className="min-w-0 flex-1 truncate">{invoice.description}</span>
            {invoice.number && <StatusPill status={invoice.status} />}
          </Link>
        </li>
      ))}
    </ul>
  );
}
