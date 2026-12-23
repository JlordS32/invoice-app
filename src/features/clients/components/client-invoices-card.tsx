import { Link } from "react-router-dom";
import type { InvoiceSummary } from "@shared/contract";
import { ErrorState, Skeleton } from "@/components/data-table";
import { StatusPill } from "@/components/status-pill";
import { useInvoices } from "@/features/invoices";
import { fmtDate, fmtMoney } from "@/lib/format";
import { Panel } from "./panel";

export function ClientInvoicesCard({ clientId }: { clientId: string }) {
  const { data, isPending, error, refetch } = useInvoices({ clientId });
  if (error && !data) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Panel title="Invoices">
      {isPending ? (
        <Skeleton className="m-5 h-24" />
      ) : data.length === 0 ? (
        <p className="px-5 py-10 text-sm text-muted-foreground">
          No invoices yet. Use New invoice above to send the first one.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {data
            .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
            .map((invoice) => (
              <InvoiceLine key={invoice.id} invoice={invoice} />
            ))}
        </ul>
      )}
    </Panel>
  );
}

function InvoiceLine({ invoice }: { invoice: InvoiceSummary }) {
  return (
    <li>
      <Link
        to={`/invoices/${invoice.id}`}
        className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-surface-hover/60 focus-visible:bg-surface-hover"
      >
        <span className="min-w-0 flex-1 basis-48">
          <span className="block truncate font-medium">
            {invoice.description || "No description"}
          </span>
          <span className="block text-xs text-muted-foreground">
            <span className="font-mono">{invoice.number ?? "No number yet"}</span> · Due{" "}
            {fmtDate(invoice.paymentDue)}
          </span>
        </span>
        <StatusPill status={invoice.status} />
        <span className="ml-auto text-right font-mono font-medium tabular-nums">
          {fmtMoney(invoice.total, invoice.currency)}
        </span>
      </Link>
    </li>
  );
}
