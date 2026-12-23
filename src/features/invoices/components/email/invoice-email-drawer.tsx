import { ErrorState, SkeletonBlocks } from "@/components/data-table";
import { useSettings } from "@/features/settings";
import { useSystem } from "@/features/system";
import { useInvoice } from "../../api/invoices";
import type { EmailKind } from "../../utils/email-text";
import { Drawer, DrawerBody } from "../shared/drawer";
import { EmailComposer } from "./email-composer";

interface InvoiceEmailDrawerProps {
  invoiceId: string;
  kind: EmailKind;
  open: boolean;
  onClose: () => void;
}

const TITLES: Record<EmailKind, string> = { send: "Send", remind: "Remind about" };

export function InvoiceEmailDrawer({ open, ...props }: InvoiceEmailDrawerProps) {
  return open ? <OpenEmailDrawer {...props} /> : null;
}

function OpenEmailDrawer({ invoiceId, kind, onClose }: Omit<InvoiceEmailDrawerProps, "open">) {
  const invoice = useInvoice(invoiceId);
  const settings = useSettings();
  const system = useSystem();
  const failed = [invoice, settings, system].filter((query) => query.isError && !query.data);
  return (
    <Drawer
      eyebrow={kind === "remind" ? "Payment reminder" : "Email"}
      title={`${TITLES[kind]} ${invoice.data?.number ?? "invoice"}`}
      description={invoice.data ? `To ${invoice.data.client.name}` : "Getting the invoice."}
      onClose={onClose}
    >
      {invoice.data && settings.data && system.data ? (
        <EmailComposer
          kind={kind}
          invoice={invoice.data}
          settings={settings.data}
          system={system.data}
          onClose={onClose}
        />
      ) : (
        <DrawerBody>
          {failed.length > 0 ? (
            <ErrorState
              error={failed[0].error}
              onRetry={() => failed.forEach((query) => void query.refetch())}
            />
          ) : (
            <SkeletonBlocks
              label="Loading the email"
              count={2}
              className="flex flex-col gap-4"
              blockClassName="h-20"
            />
          )}
        </DrawerBody>
      )}
    </Drawer>
  );
}
