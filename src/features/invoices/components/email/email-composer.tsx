import type { InvoiceDetail, Settings, SystemInfo } from "@shared/contract";
import { ConfirmDialog } from "@/components/data-table";
import { Drawer, DrawerBody, DrawerFooter, ProblemNote } from "@/components/drawer";
import { Button } from "@/components/ui/button";
import { useSendEmail } from "../../hooks/use-send-email";
import { useUnsavedGuard } from "../../hooks/use-unsaved-guard";
import { useValidatedForm } from "../../hooks/use-validated-form";
import { validateEmail } from "../../utils/email-form";
import { buildEmail, readableNumber, withNumber, type EmailKind } from "../../utils/email-text";
import { EmailFields } from "./email-fields";
import { EmailNotes } from "./email-notes";
import { ManualSend } from "./manual-send";

interface EmailComposerProps {
  kind: EmailKind;
  opened: InvoiceDetail;
  invoice: InvoiceDetail;
  settings: Settings;
  system: SystemInfo;
  title: string;
  onClose: () => void;
  onEdit?: () => void;
  onReload: () => void;
}

const CHANGED_TEXT =
  "Nothing was sent, and what you typed is still here. Reloading brings the newest amounts and starts the message again.";

export function EmailComposer(props: EmailComposerProps) {
  const { kind, opened, invoice, settings, system, title, onClose, onEdit, onReload } = props;
  const canEmail = system.email.configured;
  const { send, isSending, error } = useSendEmail(kind, opened);
  const { form, patch, errors, check, showServerErrors, isDirty } = useValidatedForm(() => {
    const { subject, body } = buildEmail(kind, opened, settings);
    return {
      to: opened.clientEmail ?? "",
      cc: "",
      subject: readableNumber(subject),
      body: readableNumber(body),
      attachPdf: settings.email.attachPdf && system.pdf.available,
    };
  }, validateEmail);
  const guard = useUnsavedGuard(isDirty, onClose);
  const fill = (text: string) => (opened.number ? text : withNumber(text, invoice.number));
  const mail = { ...form, subject: fill(form.subject), body: fill(form.body) };

  const submit = async () => {
    if (!check()) return;
    try {
      await send({
        ...mail,
        to: form.to.trim(),
        cc: form.cc.trim() || undefined,
        version: opened.version,
      });
      onClose();
    } catch (problem) {
      showServerErrors(problem);
    }
  };

  const fields = (
    <EmailFields
      invoice={invoice}
      settings={settings}
      system={system}
      form={invoice.number ? mail : form}
      errors={errors}
      onPatch={patch}
    />
  );
  return (
    <Drawer title={title} description={`To ${invoice.client.name}`} onClose={guard.requestClose}>
      <DrawerBody>
        <EmailNotes kind={kind} invoice={invoice} system={system} onEdit={onEdit} />
        {canEmail ? (
          fields
        ) : (
          <ManualSend
            kind={kind}
            opened={opened}
            invoice={invoice}
            hasPdf={system.pdf.available}
            mail={mail}
            onDone={onClose}
            onReload={onReload}
          >
            {fields}
          </ManualSend>
        )}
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
      <ConfirmDialog
        {...guard.dialog}
        title="Close without sending?"
        body="What you changed in this message will be lost."
        confirmLabel="Close without sending"
        cancelLabel="Keep writing"
        destructive
      />
    </Drawer>
  );
}
