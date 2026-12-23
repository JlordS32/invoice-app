import { useState } from "react";
import type { InvoiceSummary } from "@shared/contract";
import { ErrorState, SkeletonBlocks } from "@/components/data-table";
import { useSettings } from "@/features/settings";
import { useSystem } from "@/features/system";
import { useInvoice } from "../../api/invoices";
import { InvoiceEmailDrawer } from "../email/invoice-email-drawer";
import { Drawer, DrawerBody } from "../shared/drawer";
import { InvoiceFormSheet } from "./invoice-form-sheet";

interface InvoiceFormDrawerProps {
  open: boolean;
  onClose: () => void;
  invoice?: Pick<InvoiceSummary, "id">;
  clientId?: string;
}

export function InvoiceFormDrawer({ open, ...props }: InvoiceFormDrawerProps) {
  return open ? <OpenInvoiceForm {...props} /> : null;
}

function OpenInvoiceForm({ onClose, invoice, clientId }: Omit<InvoiceFormDrawerProps, "open">) {
  const [emailingId, setEmailingId] = useState<string | null>(null);
  const settings = useSettings();
  const system = useSystem();
  const detail = useInvoice(invoice?.id);
  const waiting = [settings, system, ...(invoice ? [detail] : [])];
  const failed = waiting.filter((query) => query.isError && !query.data);

  if (emailingId) {
    return <InvoiceEmailDrawer invoiceId={emailingId} kind="send" open onClose={onClose} />;
  }
  if (settings.data && system.data && (!invoice || detail.data)) {
    return (
      <InvoiceFormSheet
        settings={settings.data}
        today={system.data.today}
        invoice={invoice ? detail.data : undefined}
        clientId={clientId}
        onClose={onClose}
        onEmail={setEmailingId}
      />
    );
  }
  return (
    <Drawer
      side="left"
      eyebrow="Invoice"
      title={invoice ? "Edit invoice" : "New invoice"}
      description="Getting your details ready."
      onClose={onClose}
    >
      <DrawerBody>
        {failed.length > 0 ? (
          <ErrorState
            error={failed[0].error}
            onRetry={() => failed.forEach((query) => void query.refetch())}
          />
        ) : (
          <SkeletonBlocks
            label="Loading the form"
            count={3}
            className="flex flex-col gap-4"
            blockClassName="h-16"
          />
        )}
      </DrawerBody>
    </Drawer>
  );
}
