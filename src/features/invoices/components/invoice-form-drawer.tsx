import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useClients } from "@/features/clients";
import { useCreateInvoice } from "../api/use-create-invoice";
import { useUpdateInvoice } from "../api/use-update-invoice";
import { useInvoiceForm } from "../hooks/use-invoice-form";
import type { Invoice } from "../types/invoice";
import {
  formToPatchBody,
  formToPostBody,
  invoiceToForm,
} from "../utils/invoice-form-mappers";
import { fmtMoney } from "../utils/format";
import { InvoiceFormBillFrom } from "./invoice-form-bill-from";
import { InvoiceFormBillTo } from "./invoice-form-bill-to";
import { InvoiceFormDetails } from "./invoice-form-details";
import { InvoiceFormItems } from "./invoice-form-items";

export type InvoiceFormMode = "create" | "edit";

interface InvoiceFormDrawerProps {
  mode: InvoiceFormMode;
  open: boolean;
  onClose: () => void;
  invoice?: Invoice;
}

export function InvoiceFormDrawer({
  mode,
  open,
  onClose,
  invoice,
}: InvoiceFormDrawerProps) {
  const { data: clients = [] } = useClients();
  const createMut = useCreateInvoice();
  const updateMut = useUpdateInvoice();

  const initial = useMemo(
    () => (mode === "edit" && invoice ? invoiceToForm(invoice) : undefined),
    [mode, invoice],
  );
  const form = useInvoiceForm({ initial, resetSignal: open });
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleClose = () => {
    setSubmitError(null);
    onClose();
  };

  const submit = async (status: "draft" | "pending") => {
    setSubmitError(null);
    const errs = form.validate();
    if (Object.keys(errs).length > 0) return;
    try {
      if (mode === "edit" && invoice) {
        await updateMut.mutateAsync({
          id: invoice.id,
          body: formToPatchBody(form.state),
        });
      } else {
        await createMut.mutateAsync(formToPostBody(form.state, status));
      }
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Save failed");
    }
  };

  const isSaving = createMut.isPending || updateMut.isPending;

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) handleClose();
      }}
    >
      <SheetContent
        side="left"
        className="flex w-[min(640px,calc(100vw-var(--sidebar-w)))] max-w-none flex-col gap-0 bg-card p-0 data-[side=left]:left-[var(--sidebar-w)]"
      >
        <SheetHeader className="border-b border-border px-8 py-6">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground">
            {mode === "edit" ? "EDITING" : "NEW"}
          </span>
          <SheetTitle className="text-[26px] font-medium tracking-tight">
            {mode === "edit" && invoice ? (
              <>
                Editing <span className="font-mono">#{invoice.id}</span>
              </>
            ) : (
              "New invoice"
            )}
          </SheetTitle>
          <SheetDescription className="sr-only">
            {mode === "edit" ? "Edit invoice details" : "Create a new invoice"}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="flex flex-col gap-8">
            <InvoiceFormBillFrom
              address={form.state.senderAddress}
              onChange={(field, value) => form.setAddress("senderAddress", field, value)}
            />
            <InvoiceFormBillTo
              clients={clients}
              clientId={form.state.clientId}
              clientName={form.state.clientName}
              clientEmail={form.state.clientEmail}
              address={form.state.clientAddress}
              errors={form.errors}
              onPickClient={form.pickClient}
              onNameChange={(v) => form.setField("clientName", v)}
              onEmailChange={(v) => form.setField("clientEmail", v)}
              onAddressChange={(field, value) =>
                form.setAddress("clientAddress", field, value)
              }
              onCustomEdit={form.clearClientId}
            />
            <InvoiceFormDetails
              createdAt={form.state.createdAt}
              paymentTerms={form.state.paymentTerms}
              paymentDue={form.state.paymentDue}
              description={form.state.description}
              errors={form.errors}
              onCreatedAtChange={form.setCreatedAt}
              onPaymentTermsChange={form.setPaymentTerms}
              onDescriptionChange={(v) => form.setField("description", v)}
            />
            <InvoiceFormItems
              items={form.state.items}
              errors={form.errors}
              onAdd={form.addItem}
              onRemove={form.removeItem}
              onChange={form.setItem}
            />
            {submitError ? (
              <p className="text-[13px] font-medium text-status-overdue-fg">
                {submitError}
              </p>
            ) : null}
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-border bg-muted/40 px-8 py-5">
          <div className="flex flex-col">
            <span className="font-mono text-[10px] tracking-wider text-muted-foreground">
              GRAND TOTAL
            </span>
            <span className="font-mono text-[20px] font-medium tabular-nums">
              {fmtMoney(form.total)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="rounded-full"
              disabled={isSaving}
            >
              {mode === "edit" ? "Cancel" : "Discard"}
            </Button>
            {mode === "create" && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => submit("draft")}
                className="rounded-full"
                disabled={isSaving}
              >
                Save as draft
              </Button>
            )}
            <Button
              type="button"
              onClick={() => submit("pending")}
              className="gap-1.5 rounded-full"
              disabled={isSaving}
            >
              <Check className="size-4" />
              {mode === "edit" ? "Save changes" : "Save & send"}
            </Button>
          </div>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
