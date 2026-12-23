import { useMutation } from "@tanstack/react-query";
import type { InvoiceDetail } from "@shared/contract";
import { useIssueInvoice, useMarkSent } from "../api/invoices";
import { openPrintPage, savePdf } from "../utils/pdf";

export const useManualSend = (invoice: InvoiceDetail, hasPdf: boolean) => {
  const issue = useIssueInvoice();
  const markSent = useMarkSent();
  const pdf = useMutation({
    mutationFn: async () => {
      if (hasPdf) await savePdf(invoice.id);
      else openPrintPage(invoice.id);
    },
  });
  const getFile = async () => {
    if (invoice.status === "draft") await issue.mutateAsync(invoice.id);
    await pdf.mutateAsync();
  };
  return {
    getFile: () => void getFile().catch(() => undefined),
    markSent: (onDone: (sent: InvoiceDetail) => void) =>
      markSent.mutate(invoice.id, { onSuccess: onDone }),
    isGettingFile: issue.isPending || pdf.isPending,
    isMarking: markSent.isPending,
    hasFile: pdf.isSuccess,
    fileError: issue.error ?? pdf.error,
    canPrintInstead: pdf.isError,
    markError: markSent.error,
  };
};
