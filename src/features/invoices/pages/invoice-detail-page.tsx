import { Link, useParams } from "react-router-dom";
import type { InvoiceDetail } from "@shared/contract";
import { EmptyState, ErrorState, SkeletonBlocks } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ActivityFeed, useEvents } from "@/features/events";
import { ApiError } from "@/lib/api-error";
import { useInvoice } from "../api/invoices";
import { ActionPanels } from "../components/detail/action-panels";
import { DetailFacts, DetailParties } from "../components/detail/detail-facts";
import { BackLink, DetailHero } from "../components/detail/detail-hero";
import { DetailItems } from "../components/detail/detail-items";
import { PaymentsCard } from "../components/detail/payments-card";
import { Card, PageFrame } from "../components/shared/card";
import { useInvoiceActions } from "../hooks/use-invoice-actions";

const NOT_FOUND = 404;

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
          count={3}
          className="flex flex-col gap-6"
          blockClassName="h-28"
        />
      )}
    </PageFrame>
  );
}

function LoadedInvoice({ invoice }: { invoice: InvoiceDetail }) {
  const actions = useInvoiceActions(invoice);
  return (
    <PageFrame>
      <DetailHero invoice={invoice} actions={actions} />
      <Card>
        <DetailFacts invoice={invoice} />
        <Separator />
        <DetailParties invoice={invoice} />
        <Separator />
        <DetailItems invoice={invoice} />
        {invoice.notes && (
          <div className="rounded-xl border-l-2 border-primary bg-surface-sunken px-5 py-4">
            <h2 className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
              Notes
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed whitespace-pre-line text-ink-2 wrap-anywhere">
              {invoice.notes}
            </p>
          </div>
        )}
      </Card>
      <PaymentsCard invoice={invoice} isBusy={actions.isBusy} onRemove={actions.takeBackPayment} />
      <ActivityCard invoiceId={invoice.id} />
      <ActionPanels invoice={invoice} actions={actions} />
    </PageFrame>
  );
}

function ActivityCard({ invoiceId }: { invoiceId: string }) {
  const { data: events, error, refetch } = useEvents({ invoiceId });
  return (
    <Card title="Activity">
      {events ? (
        <ActivityFeed events={events} />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <p role="status" className="text-sm text-muted-foreground">
          Loading activity...
        </p>
      )}
    </Card>
  );
}
