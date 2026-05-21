import { ChevronLeft, Check, Download, Mail, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Invoice } from "../types/invoice";
import { StatusPill } from "@/components/status-pill";

interface InvoiceDetailHeroProps {
  invoice: Invoice;
  onBack: () => void;
  onDownload?: () => void;
  onSendEmail?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onMarkPaid?: () => void;
  markingPaid?: boolean;
  deleting?: boolean;
}

export function InvoiceDetailHero(props: InvoiceDetailHeroProps) {
  const { invoice, onBack, onDownload, onSendEmail, onEdit, onDelete, onMarkPaid, markingPaid, deleting } = props;

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ChevronLeft className="size-3.5" />
        <span>Back to invoices</span>
      </button>

      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        <div className="min-w-0 flex-1 basis-[260px]">
          <div className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
            Invoice
          </div>
          <h1 className="mt-1.5 font-mono text-[36px] font-medium leading-[1.05] tracking-tight">
            #{invoice.id}
          </h1>
          <p className="mt-2 text-[15px] text-muted-foreground">
            {invoice.description}
            {invoice.clientName && <> · for {invoice.clientName}</>}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col items-start gap-1.5">
            <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
              Status
            </span>
            <StatusPill status={invoice.status} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={onDownload} className="gap-2 rounded-full">
              <Download className="size-4" />
              Download
            </Button>
            <Button variant="outline" onClick={onSendEmail} className="gap-2 rounded-full">
              <Mail className="size-4" />
              Send email
            </Button>
            <Button variant="outline" onClick={onEdit} className="gap-2 rounded-full">
              <Pencil className="size-4" />
              Edit
            </Button>
            <Button
              variant="destructive"
              onClick={onDelete}
              disabled={deleting}
              className="gap-2 rounded-full"
            >
              <Trash2 className="size-4" />
              Delete
            </Button>
            {invoice.status !== "paid" && (
              <Button
                onClick={onMarkPaid}
                disabled={markingPaid}
                className="gap-2 rounded-full"
              >
                <Check className="size-4" />
                Mark as paid
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
