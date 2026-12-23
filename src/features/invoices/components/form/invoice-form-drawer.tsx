import { useState } from "react";
import type { InvoiceDetail, InvoiceSummary } from "@shared/contract";
import { ErrorState, SkeletonBlocks } from "@/components/data-table";
import { Drawer, DrawerBody } from "@/components/drawer";
import { useSettings } from "@/features/settings";
import { useSystem } from "@/features/system";
import { useInvoice } from "../../api/invoices";
import { InvoiceEmailDrawer } from "../email/invoice-email-drawer";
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

const useOpenedInvoice = (id: string | undefined) => {
  const detail = useInvoice(id);
  const [opened, setOpened] = useState<InvoiceDetail | undefined>();
  const [round, setRound] = useState(0);
  if (!opened && detail.data && !detail.isFetching) setOpened(detail.data);
  const reload = async () => {
    const { data } = await detail.refetch();
    if (!data) return;
    setOpened(data);
    setRound((current) => current + 1);
  };
  return { detail, opened, round, reload };
};

function OpenInvoiceForm({ onClose, invoice, clientId }: Omit<InvoiceFormDrawerProps, "open">) {
  const [emailingId, setEmailingId] = useState<string | null>(null);
  const settings = useSettings();
  const system = useSystem();
  const { detail, opened, round, reload } = useOpenedInvoice(invoice?.id);
  const waiting = [settings, system, ...(invoice ? [detail] : [])];
  const failed = waiting.filter((query) => query.isError && !query.data);

  if (emailingId) {
    return <InvoiceEmailDrawer invoiceId={emailingId} kind="send" open onClose={onClose} />;
  }
  if (settings.data && system.data && (!invoice || opened)) {
    return (
      <InvoiceFormSheet
        key={round}
        settings={settings.data}
        today={system.data.today}
        canEmail={system.data.email.configured}
        invoice={opened}
        clientId={clientId}
        onClose={onClose}
        onEmail={setEmailingId}
        onReload={() => void reload()}
      />
    );
  }
  return (
    <Drawer
      width="wide"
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
