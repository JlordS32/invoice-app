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
import { DetailActivitySection, useEvents } from "@/features/events";
import { fmtMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useInvoice } from "../api/use-invoice";
import { useMarkInvoicePaid } from "../api/use-update-invoice";
import { useDeleteInvoice } from "../api/use-delete-invoice";
import { InvoiceDetailScreen } from "../components/invoice-detail-screen";
import { InvoiceFormDrawer } from "../components/invoice-form-drawer";
import { InvoicePrintCanvas } from "../components/invoice-print-canvas";
import { InvoiceSendEmailDrawer } from "../components/invoice-send-email-drawer";

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: invoice, isLoading, error } = useInvoice(id);
  const { data: events = [] } = useEvents(
    invoice ? { invoiceId: invoice.id } : undefined,
  );
  const markPaid = useMarkInvoicePaid();
  const remove = useDeleteInvoice();
  const [editing, setEditing] = useState(false);
  const [composing, setComposing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [confirmingMarkPaid, setConfirmingMarkPaid] = useState(false);

  const goBack = () => navigate("/invoices");

  if (isLoading) return <DetailFrame><LoadingMessage /></DetailFrame>;
  if (error || !invoice) return <DetailFrame><NotFound onBack={goBack} /></DetailFrame>;

  const handleConfirmMarkPaid = () => {
    markPaid.mutate(invoice.id, {
      onSettled: () => setConfirmingMarkPaid(false),
    });
  };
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
      <InvoiceDetailScreen
        invoice={invoice}
        onBack={goBack}
        onDownload={handleDownload}
        onSendEmail={() => setComposing(true)}
        onEdit={() => setEditing(true)}
        onMarkPaid={() => setConfirmingMarkPaid(true)}
        onDelete={() => setConfirmingDelete(true)}
        markingPaid={markPaid.isPending}
        deleting={remove.isPending}
      />
      <div className="screen-only">
        <DetailActivitySection
          events={events}
          invoices={[invoice]}
          onOpen={(invoiceId) => navigate(`/invoices/${invoiceId}`)}
        />
      </div>
      <InvoicePrintCanvas invoice={invoice} />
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
      <AlertDialog
        open={confirmingMarkPaid}
        onOpenChange={(next) => {
          if (!markPaid.isPending) setConfirmingMarkPaid(next);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark as paid?</AlertDialogTitle>
            <AlertDialogDescription>
              Invoice #{invoice.id} for {fmtMoney(invoice.total)} will be flagged paid and a
              payment_received event will be logged. This cannot be reversed from the UI.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={markPaid.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmMarkPaid();
              }}
              disabled={markPaid.isPending}
            >
              Mark as paid
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DetailFrame>
  );
}

function DetailFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-[clamp(28px,3.6vw,56px)] pb-14 pt-[clamp(24px,3.4vw,48px)]">
      {children}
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
