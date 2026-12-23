import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { InvoiceSummary, PaymentDto } from "@shared/contract";
import { useSystem } from "@/features/system";
import { fmtMoney } from "@/lib/format";
import {
  useAddPayment,
  useDeleteInvoice,
  useDuplicateInvoice,
  useIssueInvoice,
  useRemovePayment,
  useUpdateInvoice,
  useVoidInvoice,
} from "../api/invoices";
import type { InvoiceAction } from "../utils/lifecycle";
import { downloadInvoice } from "../utils/pdf";

export type OpenPanel = "edit" | "send" | "remind" | "record-payment" | null;
export type Confirming = "mark-sent" | "void" | "delete" | null;

export const useInvoiceActions = (invoice: InvoiceSummary) => {
  const navigate = useNavigate();
  const { data: system } = useSystem();
  const [panel, setPanel] = useState<OpenPanel>(null);
  const [confirming, setConfirming] = useState<Confirming>(null);
  const issue = useIssueInvoice();
  const voiding = useVoidInvoice();
  const remove = useDeleteInvoice();
  const duplicate = useDuplicateInvoice();
  const update = useUpdateInvoice();
  const addPayment = useAddPayment();
  const removePayment = useRemovePayment();
  const { id } = invoice;
  const name = invoice.number ?? "Draft";

  const setArchived = (archived: boolean) =>
    update.mutate(
      { id, body: { archived } },
      {
        onSuccess: () =>
          toast.success(archived ? `${name} archived.` : `${name} is active again.`, {
            action: { label: "Undo", onClick: () => setArchived(!archived) },
          }),
      },
    );

  const run = (action: InvoiceAction) => {
    if (action === "archive" || action === "unarchive") setArchived(action === "archive");
    else if (action === "repeat") void navigate(`/recurring?from=${encodeURIComponent(id)}`);
    else if (action === "duplicate")
      duplicate.mutate(id, {
        onSuccess: (copy) => {
          toast.success("Copied to a new draft dated today.");
          void navigate(`/invoices/${copy.id}`);
        },
      });
    else if (action === "mark-sent" || action === "void" || action === "delete")
      setConfirming(action);
    else setPanel(action);
  };

  const confirm = () => {
    const onSettled = () => setConfirming(null);
    if (confirming === "mark-sent")
      issue.mutate(id, {
        onSettled,
        onSuccess: (sent) => toast.success(`${sent.number ?? "Invoice"} is marked as sent.`),
      });
    if (confirming === "void")
      voiding.mutate(id, { onSettled, onSuccess: () => toast.success(`${name} is void.`) });
    if (confirming === "delete")
      remove.mutate(id, {
        onSettled,
        onSuccess: () => {
          toast.success("Draft deleted.");
          void navigate("/invoices", { replace: true });
        },
      });
  };

  const takeBackPayment = (payment: PaymentDto) => {
    const { amount, date, method, note } = payment;
    removePayment.mutate(
      { id, paymentId: payment.id },
      {
        onSuccess: () =>
          toast.success(`Payment of ${fmtMoney(amount, invoice.currency)} removed.`, {
            action: {
              label: "Undo",
              onClick: () =>
                addPayment.mutate(
                  { id, body: { amount, date, method, note } },
                  { onSuccess: () => toast.success("Payment is back.") },
                ),
            },
          }),
      },
    );
  };

  return {
    run,
    panel,
    closePanel: () => setPanel(null),
    confirming,
    cancelConfirm: () => setConfirming(null),
    confirm,
    isConfirmPending: issue.isPending || voiding.isPending || remove.isPending,
    isBusy: duplicate.isPending || update.isPending || removePayment.isPending,
    hasPdf: system?.pdf.available ?? false,
    canDownload: Boolean(system),
    download: () => void downloadInvoice(id, system?.pdf.available ?? false),
    takeBackPayment,
  };
};

export type InvoiceActions = ReturnType<typeof useInvoiceActions>;
