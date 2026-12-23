import type { RecurringDto } from "@shared/contract";
import { ErrorState, SkeletonBlocks } from "@/components/data-table";
import { Drawer, DrawerBody, useInvoice } from "@/features/invoices";
import { useSettings } from "@/features/settings";
import { useSystem } from "@/features/system";
import { blankRepeat, repeatFromInvoice, repeatToForm } from "../utils/repeat-form";
import { RepeatFormSheet } from "./repeat-form-sheet";

interface RepeatDrawerProps {
  repeat?: RecurringDto;
  invoiceId?: string;
  onClose: () => void;
}

export function RepeatDrawer({ repeat, invoiceId, onClose }: RepeatDrawerProps) {
  const settings = useSettings();
  const system = useSystem();
  const invoice = useInvoice(invoiceId);
  const failed = [settings, system, ...(invoiceId ? [invoice] : [])].filter(
    (query) => query.isError && !query.data,
  );

  if (settings.data && system.data && (!invoiceId || invoice.data)) {
    const { today } = system.data;
    const settingsNow = settings.data;
    const source = invoice.data;
    const initial = () => {
      if (repeat) return repeatToForm(repeat);
      return source ? repeatFromInvoice(source, today) : blankRepeat(settingsNow, today);
    };
    return (
      <RepeatFormSheet
        initial={initial}
        settings={settingsNow}
        today={today}
        repeat={repeat}
        onClose={onClose}
      />
    );
  }
  return (
    <Drawer
      side="left"
      eyebrow="New"
      title="Repeat invoice"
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
