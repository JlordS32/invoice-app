import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { InvoiceSummary } from "@shared/contract";
import { isChangedElsewhere, showApiError } from "@/lib/api-error";
import { useDeleteInvoice, useLoadInvoice, useMarkSent, useVoidInvoice } from "../api/invoices";

export type ConfirmKind = "mark-sent" | "void" | "delete";

interface Confirming {
  kind: ConfirmKind;
  version: number;
  isOutdated?: boolean;
}

export const useConfirmedAction = ({ id, number, version }: InvoiceSummary) => {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState<Confirming | null>(null);
  const [isReloading, setIsReloading] = useState(false);
  const markSent = useMarkSent();
  const voiding = useVoidInvoice();
  const remove = useDeleteInvoice();
  const loadInvoice = useLoadInvoice();
  const close = () => setConfirming(null);

  const onError = (error: unknown) => {
    if (isChangedElsewhere(error))
      return setConfirming((current) => current && { ...current, isOutdated: true });
    close();
    showApiError(error);
  };

  const run = ({ kind, version: seen }: Confirming) => {
    const invoice = { id, version: seen };
    if (kind === "mark-sent")
      markSent.mutate(invoice, {
        onError,
        onSuccess: (sent) => {
          close();
          toast.success(`${sent.number ?? "Invoice"} is marked as sent.`);
        },
      });
    if (kind === "void")
      voiding.mutate(invoice, {
        onError,
        onSuccess: () => {
          close();
          toast.success(`${number ?? "Draft"} is void.`);
        },
      });
    if (kind === "delete")
      remove.mutate(id, {
        onSettled: close,
        onSuccess: () => {
          toast.success("Draft deleted.");
          void navigate("/invoices", { replace: true });
        },
      });
  };

  const reload = async () => {
    setIsReloading(true);
    await loadInvoice(id).catch(showApiError);
    setIsReloading(false);
    close();
  };

  return {
    confirming,
    ask: (kind: ConfirmKind) => setConfirming({ kind, version }),
    cancelConfirm: close,
    confirm: () => {
      if (!confirming) return;
      if (confirming.isOutdated) void reload();
      else run(confirming);
    },
    isConfirmPending: markSent.isPending || voiding.isPending || remove.isPending || isReloading,
  };
};
