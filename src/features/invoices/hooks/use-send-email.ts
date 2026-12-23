import { toast } from "sonner";
import type { EmailInput, InvoiceDetail } from "@shared/contract";
import { useRemindInvoice, useSendInvoice } from "../api/invoices";
import type { EmailKind } from "../utils/email-text";
import { refusedMessage } from "../utils/send-checks";
import { useAddressOffer } from "./use-address-offer";

export const useSendEmail = (kind: EmailKind, opened: InvoiceDetail) => {
  const send = useSendInvoice();
  const remind = useRemindInvoice();
  const offerToSave = useAddressOffer(opened);
  const mutation = kind === "remind" ? remind : send;
  return {
    send: async (body: EmailInput) => {
      const { invoice, refused } = await mutation.mutateAsync({ id: opened.id, body });
      if (refused.length > 0) {
        const { title, description } = refusedMessage(invoice, refused);
        toast.warning(title, { description, duration: Infinity });
        return;
      }
      const what = kind === "remind" ? "Reminder for " : "";
      toast.success(
        `${what}${invoice.number ?? "Invoice"} emailed to ${body.to}.`,
        offerToSave(body.to),
      );
    },
    isSending: mutation.isPending,
    error: mutation.error,
  };
};
