import type { InvoiceDetail, Settings } from "@shared/contract";
import { ConfirmDialog } from "@/components/data-table";
import { Drawer, DrawerBody } from "@/components/drawer";
import { useBillingSubmit } from "../../hooks/use-billing-submit";
import { useNewClient } from "../../hooks/use-new-client";
import { useSaveInvoice, type SaveMode } from "../../hooks/use-save-invoice";
import { useUnsavedGuard } from "../../hooks/use-unsaved-guard";
import { useValidatedForm } from "../../hooks/use-validated-form";
import { previewTotals } from "../../utils/billing-form";
import {
  blankInvoiceForm,
  invoiceToForm,
  toInvoiceInput,
  validateInvoice,
} from "../../utils/invoice-form";
import { invoiceName } from "../../utils/lifecycle";
import { FormSection } from "../shared/section";
import { ClientField } from "./client-field";
import { DetailFields } from "./detail-fields";
import { FromBlock, IssuedFromBlock, Lines } from "./from-block";
import { InvoiceFormFooter } from "./invoice-form-footer";
import { MoneyFields } from "./money-fields";

interface InvoiceFormSheetProps {
  settings: Settings;
  today: string;
  canEmail: boolean;
  invoice?: InvoiceDetail;
  clientId?: string;
  onClose: () => void;
  onEmail: (invoiceId: string) => void;
  onReload: () => void;
}

export function InvoiceFormSheet(props: InvoiceFormSheetProps) {
  const { settings, today, canEmail, invoice, clientId, onClose, onEmail, onReload } = props;
  const isDraft = !invoice || invoice.status === "draft";
  const billing = useValidatedForm(
    () => (invoice ? invoiceToForm(invoice) : blankInvoiceForm(settings, today, clientId ?? null)),
    validateInvoice,
  );
  const { form, patch } = billing;
  const newClient = useNewClient();
  const { errors, errorCount, readyForm } = useBillingSubmit(billing, newClient);
  const { save, isSaving, error } = useSaveInvoice(invoice);
  const guard = useUnsavedGuard(billing.isDirty || newClient.isOpen, onClose);
  const hasTax = settings.invoicing.taxRegistered || (invoice?.taxRate ?? 0) > 0;
  const currency = invoice?.currency ?? settings.business.currency;

  const submit = async (mode: SaveMode) => {
    const ready = await readyForm();
    if (!ready) return;
    try {
      const saved = await save(toInvoiceInput(ready), mode);
      if (mode === "email") onEmail(saved.id);
      else onClose();
    } catch (problem) {
      billing.showServerErrors(problem);
    }
  };

  return (
    <Drawer
      width="wide"
      title={invoice ? `Edit ${isDraft ? "draft" : invoiceName(invoice)}` : "New invoice"}
      description={
        isDraft
          ? "It gets its number when you send it."
          : invoice.sentAt === null
            ? "Your client does not have this invoice yet."
            : "Your client keeps the old version until you send this one again."
      }
      onClose={guard.requestClose}
    >
      <DrawerBody>
        {isDraft ? (
          <FromBlock business={settings.business} />
        ) : (
          <IssuedFromBlock sender={invoice.sender} />
        )}
        <FormSection title="Bill to">
          {isDraft ? (
            <ClientField
              clientId={form.clientId}
              newClient={newClient}
              error={errors.clientId}
              onChange={(id) => patch({ clientId: id })}
            />
          ) : (
            <Lines
              name={invoice.client.name}
              lines={[
                invoice.client.email,
                "The client can't change once an invoice has its number. Void it and make a new one instead.",
              ]}
            />
          )}
        </FormSection>
        <DetailFields form={form} errors={errors} onPatch={patch} />
        <MoneyFields
          form={form}
          errors={errors}
          currency={currency}
          taxLabel={invoice?.taxLabel ?? settings.invoicing.taxLabel}
          hasTax={hasTax}
          onPatch={patch}
        />
      </DrawerBody>
      <InvoiceFormFooter
        total={previewTotals(form).total}
        currency={currency}
        isDraft={isDraft}
        isResend={invoice !== undefined && invoice.sentAt !== null}
        isSaving={isSaving || newClient.isSaving}
        canEmail={canEmail}
        error={error}
        errorCount={errorCount}
        onSave={(mode) => void submit(mode)}
        onReload={onReload}
      />
      <ConfirmDialog
        {...guard.dialog}
        title="Close without saving?"
        body="Your changes to this invoice will be lost."
        confirmLabel="Close without saving"
        cancelLabel="Keep editing"
        destructive
      />
    </Drawer>
  );
}
