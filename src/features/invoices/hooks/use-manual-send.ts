import { useMutation } from "@tanstack/react-query";
import type { InvoiceDetail } from "@shared/contract";
import { useIssueInvoice } from "../api/invoices";
import { openPrintPage, savePdf } from "../utils/pdf";

export const useManualSend = (invoice: InvoiceDetail, hasPdf: boolean) => {
  const issue = useIssueInvoice();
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
    isWorking: issue.isPending || pdf.isPending,
    hasFile: pdf.isSuccess,
    issueError: issue.error,
    pdfError: pdf.error,
  };
};
