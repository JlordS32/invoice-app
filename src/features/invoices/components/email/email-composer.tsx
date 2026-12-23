import { toast } from "sonner";
import type { InvoiceDetail, Settings, SystemInfo } from "@shared/contract";
import { DrawerBody, DrawerFooter, ProblemNote } from "@/components/drawer";
import { SwitchField, TextAreaField, TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { useRemindInvoice, useSendInvoice } from "../../api/invoices";
import { useValidatedForm } from "../../hooks/use-validated-form";
import { NUMBER_PLACEHOLDER, buildEmail, withNumber, type EmailKind } from "../../utils/email-text";
import { validateEmail } from "../../utils/email-form";
import { ManualSend } from "./manual-send";

interface EmailComposerProps {
  kind: EmailKind;
  invoice: InvoiceDetail;
  settings: Settings;
  system: SystemInfo;
  onClose: () => void;
}

export function EmailComposer({ kind, invoice, settings, system, onClose }: EmailComposerProps) {
  const send = useSendInvoice();
  const remind = useRemindInvoice();
  const mutation = kind === "remind" ? remind : send;
  const canEmail = system.email.configured;
  const canAttach = system.pdf.available;
  const { form, patch, errors, check, showServerErrors } = useValidatedForm(
    () => ({
      to: invoice.client.email ?? "",
      cc: "",
      ...buildEmail(kind, invoice, settings),
      attachPdf: settings.email.attachPdf && canAttach,
    }),
    validateEmail,
  );
  const subject = withNumber(form.subject, invoice.number);
  const body = withNumber(form.body, invoice.number);

  const submit = async () => {
    if (!check()) return;
    const to = form.to.trim();
    const input = { to, cc: form.cc.trim() || undefined, subject, body, attachPdf: form.attachPdf };
    try {
      const sent = await mutation.mutateAsync({ id: invoice.id, body: input });
      const what = kind === "remind" ? "Reminder for " : "";
      toast.success(`${what}${sent.number ?? "Invoice"} emailed to ${to}.`);
      onClose();
    } catch (error) {
      showServerErrors(error);
    }
  };

  return (
    <>
      <DrawerBody>
        {!canEmail && (
          <ManualSend
            kind={kind}
            invoice={invoice}
            hasPdf={canAttach}
            mail={{ ...form, subject, body }}
            onDone={onClose}
          />
        )}
        {canEmail && system.demo && (
          <p className="rounded-xl bg-status-pending-bg px-4 py-3 text-[13px] text-status-pending-fg">
            This is sample data, so nothing can be emailed. Clear it to send real invoices.
          </p>
        )}
        <div className="flex flex-col gap-4">
          <TextField
            label="To"
            value={form.to}
            error={errors.to}
            hint={invoice.client.email ? undefined : "This client has no email saved."}
            input={{ inputMode: "email", autoComplete: "off" }}
            onChange={(to) => patch({ to })}
          />
          <TextField
            label="Copy to"
            value={form.cc}
            error={errors.cc}
            hint={
              canEmail && settings.email.bccSelf
                ? "You also get a copy yourself."
                : "Optional. Separate addresses with commas."
            }
            input={{ inputMode: "email", autoComplete: "off" }}
            onChange={(cc) => patch({ cc })}
          />
          <TextField
            label="Subject"
            value={subject}
            error={errors.subject}
            onChange={(value) => patch({ subject: value })}
          />
          <TextAreaField
            label="Message"
            value={body}
            error={errors.body}
            hint={
              !invoice.number && `${subject}${body}`.includes(NUMBER_PLACEHOLDER)
                ? `Keep ${NUMBER_PLACEHOLDER} as it is. The invoice number goes there when you send.`
                : undefined
            }
            textarea={{ rows: 10 }}
            onChange={(value) => patch({ body: value })}
          />
          {canEmail && canAttach && (
            <SwitchField
              label="Attach the PDF"
              checked={form.attachPdf}
              onChange={(attachPdf) => patch({ attachPdf })}
            />
          )}
          {canEmail && !canAttach && (
            <p className="text-[13px] text-muted-foreground">
              No PDF can be attached: this computer has no Chrome or Edge to make one.
            </p>
          )}
        </div>
      </DrawerBody>
      {canEmail && (
        <DrawerFooter>
          <ProblemNote error={mutation.error} />
          <p className="min-w-0 flex-1 basis-40 text-xs text-muted-foreground wrap-anywhere">
            {system.email.from ? `From ${system.email.from}` : ""}
          </p>
          <Button disabled={mutation.isPending || system.demo} onClick={() => void submit()}>
            {mutation.isPending ? "Sending..." : kind === "remind" ? "Send reminder" : "Send invoice"}
          </Button>
        </DrawerFooter>
      )}
    </>
  );
}
