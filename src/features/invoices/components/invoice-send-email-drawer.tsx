import { useEffect, useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useSendInvoice } from "../api/use-send-invoice";
import { fmtDate, fmtMoney } from "../utils/format";
import type { Invoice } from "../types/invoice";
import { FormField, FormGrid } from "./invoice-form-section";

interface InvoiceSendEmailDrawerProps {
  invoice: Invoice;
  open: boolean;
  onClose: () => void;
}

interface ComposeState {
  to: string;
  cc: string;
  subject: string;
  body: string;
}

const initialState = (invoice: Invoice): ComposeState => {
  const firstName = (invoice.clientName || "").split(" ")[0] || "there";
  const description = invoice.description || "the recent work";
  return {
    to: invoice.clientEmail || "",
    cc: "",
    subject: `Invoice #${invoice.id} - ${description}`,
    body:
      `Hi ${firstName},\n\n` +
      `Please find attached invoice #${invoice.id} for ${description}, ` +
      `due ${fmtDate(invoice.paymentDue)} (total ${fmtMoney(invoice.total)}).\n\n` +
      `You can pay by bank transfer using the details on the invoice, ` +
      `or use the card link in this email.\n\n` +
      `Thanks for the work - much appreciated.`,
  };
};

export function InvoiceSendEmailDrawer({
  invoice,
  open,
  onClose,
}: InvoiceSendEmailDrawerProps) {
  const [state, setState] = useState<ComposeState>(() => initialState(invoice));
  const [submitError, setSubmitError] = useState<string | null>(null);
  const send = useSendInvoice();

  useEffect(() => {
    if (open) {
      setState(initialState(invoice));
      setSubmitError(null);
    }
  }, [open, invoice]);

  const update = <K extends keyof ComposeState>(key: K, value: ComposeState[K]) =>
    setState((prev) => ({ ...prev, [key]: value }));

  const handleClose = () => {
    setSubmitError(null);
    onClose();
  };

  const canSend = state.to.trim().length > 0 && state.subject.trim().length > 0;

  const handleSend = async () => {
    if (!canSend) return;
    setSubmitError(null);
    try {
      await send.mutateAsync({
        id: invoice.id,
        to: state.to.trim(),
        cc: state.cc.trim() || undefined,
        subject: state.subject.trim(),
        body: state.body,
      });
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Send failed");
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) handleClose();
      }}
    >
      <SheetContent
        side="right"
        className="flex w-[min(520px,80vw)] max-w-none flex-col gap-0 bg-card p-0"
      >
        <SheetHeader className="border-b border-border px-8 py-6">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
            SEND EMAIL
          </span>
          <SheetTitle className="text-[26px] font-medium tracking-tight">
            <>
              Sending <span className="font-mono">#{invoice.id}</span>
            </>
          </SheetTitle>
          <SheetDescription className="sr-only">
            Compose and send invoice email
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-6">
          <FormGrid>
            <FormField label="TO" wide htmlFor="send-to">
              <Input
                id="send-to"
                type="email"
                value={state.to}
                onChange={(e) => update("to", e.target.value)}
                placeholder="client@example.com"
              />
            </FormField>
            <FormField label="CC" wide htmlFor="send-cc">
              <Input
                id="send-cc"
                value={state.cc}
                onChange={(e) => update("cc", e.target.value)}
                placeholder="Optional"
              />
            </FormField>
            <FormField label="SUBJECT" wide htmlFor="send-subject">
              <Input
                id="send-subject"
                value={state.subject}
                onChange={(e) => update("subject", e.target.value)}
              />
            </FormField>
            <FormField label="BODY" wide htmlFor="send-body">
              <Textarea
                id="send-body"
                rows={8}
                value={state.body}
                onChange={(e) => update("body", e.target.value)}
              />
            </FormField>
          </FormGrid>
          {submitError ? (
            <p className="mt-4 text-[13px] font-medium text-status-overdue-fg">
              {submitError}
            </p>
          ) : null}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-border bg-muted/40 px-8 py-5">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            className="rounded-full"
            disabled={send.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSend}
            className="gap-1.5 rounded-full"
            disabled={!canSend || send.isPending}
          >
            <Mail className="size-4" />
            {send.isPending ? "Sending..." : "Send email"}
          </Button>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
