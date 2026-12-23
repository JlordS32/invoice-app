import { useState } from "react";
import type { InvoiceSummary } from "@shared/contract";
import { ErrorState, SkeletonBlocks } from "@/components/data-table";
import { Drawer, DrawerBody } from "@/components/drawer";
import { useSettings } from "@/features/settings";
import { useSystem } from "@/features/system";
import { useOpenedInvoice } from "../../hooks/use-opened-invoice";
import { InvoiceEmailDrawer } from "../email/invoice-email-drawer";
import { InvoiceFormSheet } from "./invoice-form-sheet";

interface InvoiceFormDrawerProps {
  open: boolean;
  onClose: () => void;
  invoice?: Pick<InvoiceSummary, "id">;
  clientId?: string;
}

export function InvoiceFormDrawer({ open, ...props }: InvoiceFormDrawerProps) {
  return open ? <InvoiceSteps {...props} /> : null;
}

interface Step {
  name: "form" | "email";
  invoiceId?: string;
}

function InvoiceSteps({ onClose, invoice, clientId }: Omit<InvoiceFormDrawerProps, "open">) {
  const [step, setStep] = useState<Step>({ name: "form", invoiceId: invoice?.id });
  if (step.name === "email" && step.invoiceId) {
    return (
      <InvoiceEmailDrawer
        invoiceId={step.invoiceId}
        kind="send"
        open
        onClose={onClose}
        onEdit={() => setStep({ ...step, name: "form" })}
      />
    );
  }
  return (
    <InvoiceFormLoader
      invoiceId={step.invoiceId}
      clientId={clientId}
      onClose={onClose}
      onEmail={(invoiceId) => setStep({ name: "email", invoiceId })}
    />
  );
}

interface InvoiceFormLoaderProps {
  invoiceId?: string;
  clientId?: string;
  onClose: () => void;
  onEmail: (invoiceId: string) => void;
}

function InvoiceFormLoader({ invoiceId, clientId, onClose, onEmail }: InvoiceFormLoaderProps) {
  const settings = useSettings();
  const system = useSystem();
  const { detail, opened, round, reload } = useOpenedInvoice(invoiceId);
  const waiting = [settings, system, ...(invoiceId ? [detail] : [])];
  const failed = waiting.filter((query) => query.isError && !query.data);

  if (settings.data && system.data && (!invoiceId || opened)) {
    return (
      <InvoiceFormSheet
        key={round}
        settings={settings.data}
        today={system.data.today}
        canEmail={system.data.email.configured}
        invoice={opened}
        clientId={clientId}
        onClose={onClose}
        onEmail={onEmail}
        onReload={reload}
      />
    );
  }
  return (
    <Drawer
      width="wide"
      title={invoiceId ? "Edit invoice" : "New invoice"}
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
