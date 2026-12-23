import { toast } from "sonner";
import type { EmailInput, EmailResult } from "@shared/contract";
import { useRemindInvoice, useSendInvoice } from "../api/invoices";
import type { EmailKind } from "../utils/email-text";
import { refusedMessage } from "../utils/send-checks";

const announce = (kind: EmailKind, to: string, { invoice, refused }: EmailResult) => {
  if (refused.length > 0) {
    const { title, description } = refusedMessage(invoice, refused);
    toast.warning(title, { description, duration: Infinity });
    return;
  }
  const what = kind === "remind" ? "Reminder for " : "";
  toast.success(`${what}${invoice.number ?? "Invoice"} emailed to ${to}.`);
};

export const useSendEmail = (kind: EmailKind, invoiceId: string) => {
  const send = useSendInvoice();
  const remind = useRemindInvoice();
  const mutation = kind === "remind" ? remind : send;
  return {
    send: async (body: EmailInput) => {
      const result = await mutation.mutateAsync({ id: invoiceId, body });
      announce(kind, body.to, result);
    },
    isSending: mutation.isPending,
    error: mutation.error,
  };
};
