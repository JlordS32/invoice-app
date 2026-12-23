import type { InvoiceDetail, Settings, SystemInfo } from "@shared/contract";
import { DrawerBody, DrawerFooter, ProblemNote } from "@/components/drawer";
import { Button } from "@/components/ui/button";
import { useSendEmail } from "../../hooks/use-send-email";
import { useValidatedForm } from "../../hooks/use-validated-form";
import { validateEmail } from "../../utils/email-form";
import { buildEmail, withNumber, type EmailKind } from "../../utils/email-text";
import { EmailFields } from "./email-fields";
import { EmailNotes } from "./email-notes";
import { ManualSend } from "./manual-send";

interface EmailComposerProps {
  kind: EmailKind;
  opened: InvoiceDetail;
  invoice: InvoiceDetail;
  settings: Settings;
  system: SystemInfo;
  onClose: () => void;
  onEdit?: () => void;
  onReload: () => void;
}

const CHANGED_TEXT =
  "Nothing was sent, and what you typed is still here. Reloading brings the newest amounts and starts the message again.";

export function EmailComposer(props: EmailComposerProps) {
  const { kind, opened, invoice, settings, system, onClose, onEdit, onReload } = props;
  const canEmail = system.email.configured;
  const { send, isSending, error } = useSendEmail(kind, invoice.id);
  const { form, patch, errors, check, showServerErrors } = useValidatedForm(
    () => ({
      to: opened.client.email ?? "",
      cc: "",
      ...buildEmail(kind, opened, settings),
      attachPdf: settings.email.attachPdf && system.pdf.available,
    }),
    validateEmail,
  );
  const shown = {
    ...form,
    subject: withNumber(form.subject, invoice.number),
    body: withNumber(form.body, invoice.number),
  };

  const submit = async () => {
    if (!check()) return;
    try {
      await send({
        ...shown,
        to: form.to.trim(),
        cc: form.cc.trim() || undefined,
        version: opened.version,
      });
      onClose();
    } catch (problem) {
      showServerErrors(problem);
    }
  };

  return (
    <>
      <DrawerBody>
        <EmailNotes kind={kind} invoice={invoice} system={system} onEdit={onEdit} />
        {!canEmail && (
          <ManualSend
            kind={kind}
            invoice={invoice}
            hasPdf={system.pdf.available}
            mail={shown}
            onDone={onClose}
          />
        )}
        <EmailFields
          invoice={invoice}
          settings={settings}
          system={system}
          form={shown}
          errors={errors}
          onPatch={patch}
        />
      </DrawerBody>
      {canEmail && (
        <DrawerFooter>
          <ProblemNote error={error} onReload={onReload} changedText={CHANGED_TEXT} />
          <p className="min-w-0 flex-1 basis-40 text-xs text-muted-foreground wrap-anywhere">
            {system.email.from ? `From ${system.email.from}` : ""}
          </p>
          <Button disabled={system.demo} busy={isSending} onClick={() => void submit()}>
            {isSending ? "Sending..." : kind === "remind" ? "Send reminder" : "Send invoice"}
          </Button>
        </DrawerFooter>
      )}
    </>
  );
}
