import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useInvoice } from "../api/use-invoice";
import { useMarkInvoicePaid } from "../api/use-update-invoice";
import { useDeleteInvoice } from "../api/use-delete-invoice";
import { InvoiceAddresses } from "../components/invoice-addresses";
import { InvoiceDetailHero } from "../components/invoice-detail-hero";
import { InvoiceFormDrawer } from "../components/invoice-form-drawer";
import { InvoiceLineItems } from "../components/invoice-line-items";
import { InvoiceMetaBlock } from "../components/invoice-meta-block";
import { InvoiceSendEmailDrawer } from "../components/invoice-send-email-drawer";
import { InvoiceTimeline } from "../components/invoice-timeline";

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: invoice, isLoading, error } = useInvoice(id);
  const markPaid = useMarkInvoicePaid();
  const remove = useDeleteInvoice();
  const [editing, setEditing] = useState(false);
  const [composing, setComposing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const goBack = () => navigate("/invoices");

  if (isLoading) return <DetailFrame><LoadingMessage /></DetailFrame>;
  if (error || !invoice) return <DetailFrame><NotFound onBack={goBack} /></DetailFrame>;

  const handleMarkPaid = () => markPaid.mutate(invoice.id);
  const handleConfirmDelete = () => {
    remove.mutate(invoice.id, {
      onSuccess: () => {
        setConfirmingDelete(false);
        goBack();
      },
    });
  };
  const handleDownload = () => window.print();

  return (
    <DetailFrame>
      <div className="no-print">
        <InvoiceDetailHero
          invoice={invoice}
          onBack={goBack}
          onDownload={handleDownload}
          onSendEmail={() => setComposing(true)}
          onEdit={() => setEditing(true)}
          onMarkPaid={handleMarkPaid}
          onDelete={() => setConfirmingDelete(true)}
          markingPaid={markPaid.isPending}
          deleting={remove.isPending}
        />
      </div>
      <div className="print-area flex flex-col gap-6 rounded-[14px] border border-border bg-card p-8 md:p-9">
        <InvoiceMetaBlock invoice={invoice} />
        <Separator />
        <InvoiceAddresses invoice={invoice} />
        <Separator />
        <InvoiceLineItems invoice={invoice} />
        <DetailNote />
      </div>
      <div className="no-print">
        <InvoiceTimeline invoice={invoice} />
      </div>
      <InvoiceFormDrawer
        mode="edit"
        open={editing}
        onClose={() => setEditing(false)}
        invoice={invoice}
      />
      <InvoiceSendEmailDrawer
        invoice={invoice}
        open={composing}
        onClose={() => setComposing(false)}
      />
      <AlertDialog
        open={confirmingDelete}
        onOpenChange={(next) => {
          if (!remove.isPending) setConfirmingDelete(next);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm deletion</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove invoice #{invoice.id}. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmDelete();
              }}
              disabled={remove.isPending}
              className={cn(buttonVariants({ variant: "destructive" }), "rounded-full")}
            >
              Delete invoice
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DetailFrame>
  );
}

function DetailFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      {children}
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

function LoadingMessage() {
  return (
    <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">
      Loading invoice...
    </div>
  );
}

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-12 text-center">
      <h2 className="text-lg font-semibold">Invoice not found</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        The invoice you are looking for does not exist or has been removed.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="mt-4 text-sm font-medium text-primary hover:underline"
      >
        Back to invoices
      </button>
    </div>
  );
}
