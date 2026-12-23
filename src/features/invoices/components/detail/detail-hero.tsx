import { ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";
import type { InvoiceDetail } from "@shared/contract";
import { StatusPill } from "@/components/status-pill";
import type { InvoiceActions } from "../../hooks/use-invoice-actions";
import { ActionBar } from "./action-bar";

interface DetailHeroProps {
  invoice: InvoiceDetail;
  actions: InvoiceActions;
}

export function DetailHero({ invoice, actions }: DetailHeroProps) {
  return (
    <header className="flex flex-col gap-6">
      <BackLink />
      <div className="flex flex-col justify-between gap-x-8 gap-y-6 lg:flex-row lg:items-end">
        <div className="min-w-0 lg:max-w-[50%]">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
              Invoice
            </span>
            <StatusPill status={invoice.status} />
            {invoice.archived && (
              <span className="text-xs font-medium text-muted-foreground">Archived</span>
            )}
          </div>
          <h1
            tabIndex={-1}
            className="mt-2 font-mono text-[28px] leading-[1.05] font-medium tracking-tight wrap-anywhere sm:text-[36px]"
          >
            {invoice.number ?? "Draft"}
          </h1>
          <p className="mt-2 text-[15px] text-muted-foreground wrap-anywhere">
            {invoice.description && `${invoice.description}, `}for{" "}
            <Link
              to={`/clients/${invoice.client.id}`}
              className="text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-current"
            >
              {invoice.client.name}
            </Link>
          </p>
        </div>
        <ActionBar invoice={invoice} actions={actions} />
      </div>
    </header>
  );
}

export function BackLink() {
  return (
    <Link
      to="/invoices"
      className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary pointer-coarse:min-h-11"
    >
      <ChevronLeft className="size-3.5" aria-hidden />
      Back to invoices
    </Link>
  );
}
