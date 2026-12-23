import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { InvoiceSummary, PaymentDto } from "@shared/contract";
import { useSystem } from "@/features/system";
import { showApiError } from "@/lib/api-error";
import { fmtMoney } from "@/lib/format";
import { TOAST_WITH_ACTION_MS } from "@/lib/toast-time";
import {
  useAddPayment,
  useDuplicateInvoice,
  useRemovePayment,
  useUpdateInvoice,
} from "../api/invoices";
import type { InvoiceAction } from "../utils/lifecycle";
import { downloadInvoice, openPaper } from "../utils/pdf";
import { useConfirmedAction } from "./use-confirmed-action";

export type OpenPanel = "edit" | "send" | "remind" | "record-payment" | null;

export const useInvoiceActions = (invoice: InvoiceSummary) => {
  const navigate = useNavigate();
  const { data: system } = useSystem();
  const [panel, setPanel] = useState<OpenPanel>(null);
  const { ask, ...confirmation } = useConfirmedAction(invoice);
  const duplicate = useDuplicateInvoice();
  const update = useUpdateInvoice();
  const addPayment = useAddPayment();
  const removePayment = useRemovePayment();
  const onError = showApiError;
  const { id } = invoice;
  const name = invoice.number ?? "Draft";

  const setArchived = (archived: boolean, version: number) =>
    update.mutate(
      { id, body: { version, archived } },
      {
        onError,
        onSuccess: (updated) =>
          toast.success(archived ? `${name} archived.` : `${name} is active again.`, {
            duration: TOAST_WITH_ACTION_MS,
            action: { label: "Undo", onClick: () => setArchived(!archived, updated.version) },
          }),
      },
    );

  const download = () => void downloadInvoice(id, system?.pdf.available ?? false);

  const run = (action: InvoiceAction) => {
    if (action === "download") download();
    else if (action === "view") openPaper(id);
    else if (action === "archive" || action === "unarchive") setArchived(action === "archive", invoice.version);
    else if (action === "repeat") void navigate(`/recurring?from=${encodeURIComponent(id)}`);
    else if (action === "duplicate")
      duplicate.mutate(id, {
        onError,
        onSuccess: (copy) => {
          toast.success("Copied to a new draft dated today.");
          void navigate(`/invoices/${copy.id}`);
        },
      });
    else if (action === "mark-sent" || action === "void" || action === "delete")
      ask(action);
    else setPanel(action);
  };

  const takeBackPayment = (payment: PaymentDto) => {
    const { amount, date, method, note } = payment;
    removePayment.mutate(
      { id, paymentId: payment.id },
      {
        onError,
        onSuccess: ({ version }) =>
          toast.success(`Payment of ${fmtMoney(amount, invoice.currency)} removed.`, {
            duration: TOAST_WITH_ACTION_MS,
            action: {
              label: "Undo",
              onClick: () =>
                addPayment.mutate(
                  { id, body: { amount, date, method, note, version } },
                  { onError, onSuccess: () => toast.success("Payment is back.") },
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
    ...confirmation,
    isBusy: duplicate.isPending || update.isPending || removePayment.isPending,
    canDownload: Boolean(system),
    takeBackPayment,
  };
};

export type InvoiceActions = ReturnType<typeof useInvoiceActions>;
