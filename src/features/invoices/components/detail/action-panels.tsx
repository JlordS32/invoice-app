import type { ReactNode } from "react";
import type { InvoiceDetail } from "@shared/contract";
import { ConfirmDialog } from "@/components/data-table";
import type { ConfirmKind } from "../../hooks/use-confirmed-action";
import type { InvoiceActions } from "../../hooks/use-invoice-actions";
import { availableActions } from "../../utils/lifecycle";
import { InvoiceEmailDrawer } from "../email/invoice-email-drawer";
import { InvoiceFormDrawer } from "../form/invoice-form-drawer";
import { RecordPaymentDialog } from "./record-payment-dialog";

interface ConfirmText {
  title: string;
  body: ReactNode;
  confirmLabel: string;
  destructive: boolean;
}

const confirmText = (kind: ConfirmKind, invoice: InvoiceDetail): ConfirmText => {
  const name = invoice.number ?? "this draft";
  if (kind === "void")
    return {
      title: `Void ${name}?`,
      body: `${invoice.client.name} will no longer owe anything for it. The number stays used, and this can't be undone.`,
      confirmLabel: "Void invoice",
      destructive: true,
    };
  if (kind === "delete")
    return {
      title: "Delete this draft?",
      body: "It is removed for good. This can't be undone.",
      confirmLabel: "Delete draft",
      destructive: true,
    };
  return {
    title: `Mark ${name} as sent?`,
    body:
      invoice.status === "draft"
        ? "Use this when you sent it yourself. It gets the next invoice number and starts counting as money owed. Nothing is emailed. It can't go back to a draft."
        : `Use this when you sent it to ${invoice.client.name} yourself. Nothing is emailed.`,
    confirmLabel: "Mark as sent",
    destructive: false,
  };
};

const outdatedText = (invoice: InvoiceDetail): ConfirmText => ({
  title: "This was changed somewhere else",
  body: `Nothing was done. ${invoice.number ?? "This draft"} changed after you opened it here. Reload it, check it, then try again.`,
  confirmLabel: "Reload it",
  destructive: false,
});

interface ActionPanelsProps {
  invoice: InvoiceDetail;
  actions: InvoiceActions;
}

export function ActionPanels({ invoice, actions }: ActionPanelsProps) {
  const { panel, closePanel, confirming } = actions;
  return (
    <>
      <InvoiceFormDrawer open={panel === "edit"} invoice={invoice} onClose={closePanel} />
      <InvoiceEmailDrawer
        key={panel === "remind" ? "remind" : "send"}
        invoiceId={invoice.id}
        kind={panel === "remind" ? "remind" : "send"}
        open={panel === "send" || panel === "remind"}
        onClose={closePanel}
        onEdit={availableActions(invoice).has("edit") ? () => actions.run("edit") : undefined}
      />
      <RecordPaymentDialog
        invoice={invoice}
        open={panel === "record-payment"}
        onClose={closePanel}
      />
      {confirming && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && actions.cancelConfirm()}
          pending={actions.isConfirmPending}
          onConfirm={actions.confirm}
          {...(confirming.isOutdated ? outdatedText(invoice) : confirmText(confirming.kind, invoice))}
        />
      )}
    </>
  );
}
