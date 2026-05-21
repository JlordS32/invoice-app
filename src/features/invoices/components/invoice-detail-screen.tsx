import { Separator } from "@/components/ui/separator";
import type { Invoice } from "../types/invoice";
import { InvoiceAddresses } from "./invoice-addresses";
import { InvoiceDetailHero } from "./invoice-detail-hero";
import { InvoiceLineItems } from "./invoice-line-items";
import { InvoiceMetaBlock } from "./invoice-meta-block";
import { InvoiceTimeline } from "./invoice-timeline";

interface InvoiceDetailScreenProps {
  invoice: Invoice;
  onBack: () => void;
  onDownload: () => void;
  onSendEmail: () => void;
  onEdit: () => void;
  onMarkPaid: () => void;
  onDelete: () => void;
  markingPaid: boolean;
  deleting: boolean;
}

export function InvoiceDetailScreen({
  invoice,
  onBack,
  onDownload,
  onSendEmail,
  onEdit,
  onMarkPaid,
  onDelete,
  markingPaid,
  deleting,
}: InvoiceDetailScreenProps) {
  return (
    <div className="screen-only flex flex-col gap-6">
      <InvoiceDetailHero
        invoice={invoice}
        onBack={onBack}
        onDownload={onDownload}
        onSendEmail={onSendEmail}
        onEdit={onEdit}
        onMarkPaid={onMarkPaid}
        onDelete={onDelete}
        markingPaid={markingPaid}
        deleting={deleting}
      />
      <div className="flex flex-col gap-6 rounded-[14px] border border-border bg-card p-8 md:p-9">
        <InvoiceMetaBlock invoice={invoice} />
        <Separator />
        <InvoiceAddresses invoice={invoice} />
        <Separator />
        <InvoiceLineItems invoice={invoice} />
        <DetailNote />
      </div>
      <InvoiceTimeline invoice={invoice} />
    </div>
  );
}

function DetailNote() {
  return (
    <div className="rounded-xl border-l-2 border-primary bg-muted/50 px-5 py-4">
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
        NOTES
      </span>
      <p className="mt-2 text-[13px] leading-relaxed text-foreground/80">
        Thank you for the continued partnership. Payment via bank transfer or card link in the
        original email. Late payments accrue 1.5% per month after 14 days.
      </p>
    </div>
  );
}
