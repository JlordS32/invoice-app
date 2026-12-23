import { Link, useParams } from "react-router-dom";
import type { InvoiceDetail } from "@shared/contract";
import { EmptyState, ErrorState, SkeletonBlocks } from "@/components/data-table";
import { PageFrame } from "@/components/layout/page-frame";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ActivityFeed, useEvents } from "@/features/events";
import { ApiError } from "@/lib/api-error";
import { useMedia } from "@/lib/use-media";
import { cn } from "@/lib/utils";
import { useInvoice } from "../api/invoices";
import { ActionPanels } from "../components/detail/action-panels";
import { DetailFacts, DetailParties } from "../components/detail/detail-facts";
import { BackLink, DetailHero } from "../components/detail/detail-hero";
import { DetailItems } from "../components/detail/detail-items";
import { PaperPreview } from "../components/detail/paper-preview";
import { PaymentsCard } from "../components/detail/payments-card";
import { Card } from "../components/shared/card";
import { useInvoiceActions } from "../hooks/use-invoice-actions";
import { wasEditedAfterSending } from "../utils/lifecycle";

const NOT_FOUND = 404;
const ROOM_FOR_PREVIEW = "(min-width: 1240px)";

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: invoice, error, refetch } = useInvoice(id);
  const isMissing = error instanceof ApiError && error.status === NOT_FOUND;

  if (invoice && !isMissing) return <LoadedInvoice key={invoice.id} invoice={invoice} />;
  return (
    <PageFrame>
      <BackLink />
      {isMissing ? (
        <EmptyState
          title="Invoice not found"
          body="It may have been deleted, or the link is wrong."
          action={
            <Button asChild>
              <Link to="/invoices">See all invoices</Link>
            </Button>
          }
        />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <SkeletonBlocks
          label="Loading invoice"
          count={2}
          className="flex flex-col gap-6"
          blockClassName="h-64"
        />
      )}
    </PageFrame>
  );
}

function LoadedInvoice({ invoice }: { invoice: InvoiceDetail }) {
  const actions = useInvoiceActions(invoice);
  const history = useEvents({ invoiceId: invoice.id });
  const hasRoom = useMedia(ROOM_FOR_PREVIEW);
  const needsResend = wasEditedAfterSending(invoice, history.data ?? []);
  return (
    <PageFrame>
      <DetailHero invoice={invoice} needsResend={needsResend} actions={actions} />
      <div className={cn(hasRoom && "grid grid-cols-[minmax(0,1fr)_340px] items-start gap-8")}>
        <div className="flex min-w-0 flex-col gap-6">
          <FactsCard invoice={invoice} />
          <PaymentsCard
            invoice={invoice}
            isBusy={actions.isBusy}
            onRemove={actions.takeBackPayment}
          />
          <Card title="Activity">
            {history.data ? (
              <ActivityFeed events={history.data} about="invoice" />
            ) : history.error ? (
              <ErrorState error={history.error} onRetry={() => void history.refetch()} />
            ) : (
              <p role="status" className="text-sm text-muted-foreground">
                Loading activity...
              </p>
            )}
          </Card>
        </div>
        {hasRoom && <PaperPreview invoice={invoice} />}
      </div>
      <ActionPanels invoice={invoice} actions={actions} />
    </PageFrame>
  );
}

function FactsCard({ invoice }: { invoice: InvoiceDetail }) {
  return (
    <Card>
      <DetailFacts invoice={invoice} />
      <Separator />
      <DetailParties invoice={invoice} />
      <Separator />
      <DetailItems invoice={invoice} />
      {invoice.notes && (
        <div className="rounded-xl bg-surface-sunken px-5 py-4">
          <h2 className="text-[13px] font-medium">Notes</h2>
          <p className="mt-1.5 text-[13px] leading-relaxed whitespace-pre-line text-ink-2 wrap-anywhere">
            {invoice.notes}
          </p>
        </div>
      )}
    </Card>
  );
}
