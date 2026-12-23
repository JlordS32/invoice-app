import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { Link } from "react-router-dom";
import type { InvoiceDetail } from "@shared/contract";
import { FitText } from "@/components/fit-text";
import { StatusPill } from "@/components/status-pill";
import type { InvoiceActions } from "../../hooks/use-invoice-actions";
import { isWaitingToBeSent } from "../../utils/lifecycle";
import { ActionBar } from "./action-bar";

interface DetailHeroProps {
  invoice: InvoiceDetail;
  needsResend: boolean;
  actions: InvoiceActions;
}

const NUMBER_SIZE_PX = 36;

export function DetailHero({ invoice, needsResend, actions }: DetailHeroProps) {
  return (
    <header className="flex flex-col gap-5">
      <BackLink />
      <div className="flex flex-col justify-between gap-x-8 gap-y-5 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <StatusPill status={invoice.status} />
            {invoice.archived && (
              <span className="text-xs font-medium text-muted-foreground">Archived</span>
            )}
          </div>
          <h1 tabIndex={-1} className="mt-2 font-mono leading-[1.15] font-medium tracking-tight">
            <FitText text={invoice.number ?? "Draft"} maxSize={NUMBER_SIZE_PX} />
          </h1>
          <p className="mt-1.5 text-[15px] text-muted-foreground wrap-anywhere">
            {invoice.description && `${invoice.description}, `}for{" "}
            <Link
              to={`/clients/${invoice.client.id}`}
              className="text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-current"
            >
              {invoice.client.name}
            </Link>
          </p>
        </div>
        <ActionBar invoice={invoice} needsResend={needsResend} actions={actions} />
      </div>
      {needsResend && (
        <Notice>
          You changed this invoice after it was sent. {invoice.client.name} may still have the older
          version until you send it again.
        </Notice>
      )}
      {isWaitingToBeSent(invoice) && (
        <Notice>
          <strong className="font-semibold">Not sent yet.</strong> It has its number and counts as
          money owed, but {invoice.client.name} does not have it.
        </Notice>
      )}
    </header>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl bg-status-pending-bg px-4 py-3 text-[13px] text-status-pending-fg wrap-anywhere">
      {children}
    </p>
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
