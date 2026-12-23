import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { InvoiceDetail } from "@shared/contract";
import { useIssueInvoice, useMarkSent } from "../api/invoices";
import { openPrintPage, savePdf } from "../utils/pdf";

export const useManualSend = (opened: InvoiceDetail, hasPdf: boolean) => {
  const { id } = opened;
  const [seen, setSeen] = useState(opened);
  const issue = useIssueInvoice();
  const markSent = useMarkSent();
  const pdf = useMutation({
    mutationFn: async () => {
      if (hasPdf) await savePdf(id);
      else openPrintPage(id);
    },
  });
  const getFile = async () => {
    if (seen.status === "draft") setSeen(await issue.mutateAsync(seen));
    await pdf.mutateAsync();
  };
  return {
    getFile: () => void getFile().catch(() => undefined),
    markSent: (onDone: (sent: InvoiceDetail) => void) =>
      markSent.mutate(seen, { onSuccess: onDone }),
    isGettingFile: issue.isPending || pdf.isPending,
    isMarking: markSent.isPending,
    hasFile: pdf.isSuccess,
    fileError: issue.error ?? pdf.error,
    canPrintInstead: pdf.isError,
    markError: markSent.error,
  };
};
