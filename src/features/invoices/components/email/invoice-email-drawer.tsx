import { ErrorState, SkeletonBlocks } from "@/components/data-table";
import { Drawer, DrawerBody } from "@/components/drawer";
import { useSettings } from "@/features/settings";
import { useSystem } from "@/features/system";
import { useOpenedInvoice } from "../../hooks/use-opened-invoice";
import type { EmailKind } from "../../utils/email-text";
import { EmailComposer } from "./email-composer";

interface InvoiceEmailDrawerProps {
  invoiceId: string;
  kind: EmailKind;
  open: boolean;
  onClose: () => void;
  onEdit?: () => void;
}

const TITLES: Record<EmailKind, string> = { send: "Send", remind: "Remind about" };

export function InvoiceEmailDrawer({ open, ...props }: InvoiceEmailDrawerProps) {
  return open ? <OpenEmailDrawer {...props} /> : null;
}

function OpenEmailDrawer(props: Omit<InvoiceEmailDrawerProps, "open">) {
  const { invoiceId, kind, onClose, onEdit } = props;
  const { detail, opened, round, reload } = useOpenedInvoice(invoiceId);
  const settings = useSettings();
  const system = useSystem();
  const failed = [detail, settings, system].filter((query) => query.isError && !query.data);
  const invoice = detail.data ?? opened;
  return (
    <Drawer
      title={`${TITLES[kind]} ${invoice?.number ?? "invoice"}`}
      description={invoice ? `To ${invoice.client.name}` : "Getting the invoice."}
      onClose={onClose}
    >
      {invoice && opened && settings.data && system.data ? (
        <EmailComposer
          key={round}
          kind={kind}
          opened={opened}
          invoice={invoice}
          settings={settings.data}
          system={system.data}
          onClose={onClose}
          onEdit={onEdit}
          onReload={reload}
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
