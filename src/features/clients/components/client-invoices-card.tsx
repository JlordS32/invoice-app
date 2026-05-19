import { ChevronRight } from "lucide-react";
import { StatusPill } from "@/features/invoices/components/status-pill";
import { fmtDateShort, fmtMoney } from "@/features/invoices/utils/format";
import type { Invoice } from "@/features/invoices";

interface ClientInvoicesCardProps {
  invoices: Invoice[];
  onOpenInvoice: (id: string) => void;
}

export function ClientInvoicesCard({ invoices, onOpenInvoice }: ClientInvoicesCardProps) {
  const sorted = [...invoices].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <header className="flex items-center justify-between border-b border-border px-6 py-5">
        <div>
          <div className="font-mono text-[11px] tracking-wider text-muted-foreground">
            INVOICES
          </div>
          <h3 className="mt-1 text-xl font-medium tracking-tight">
            {sorted.length} total
          </h3>
        </div>
      </header>
      {sorted.length === 0 ? (
        <div className="px-6 py-10 text-sm text-muted-foreground">
          No invoices for this client yet.
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {sorted.map((inv) => (
            <li key={inv.id}>
              <button
                onClick={() => onOpenInvoice(inv.id)}
                className="grid w-full grid-cols-[80px_1fr_auto_120px_24px] items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-muted/40"
              >
                <span className="font-mono text-xs text-muted-foreground">
                  #{inv.id}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-medium">
                    {inv.description || "-"}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    Issued {fmtDateShort(inv.createdAt)} · Due{" "}
                    {fmtDateShort(inv.paymentDue)}
                  </div>
                </div>
                <StatusPill status={inv.status} />
                <span className="text-right font-mono font-medium tabular-nums">
                  {fmtMoney(inv.total)}
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
