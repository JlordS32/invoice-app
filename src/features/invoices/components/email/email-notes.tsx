import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { InvoiceDetail, SystemInfo } from "@shared/contract";
import { Button } from "@/components/ui/button";
import { fmtDate } from "@/lib/format";
import { missingSenderDetails } from "@/lib/sender-details";
import type { EmailKind } from "../../utils/email-text";
import { isLateBeforeSending } from "../../utils/send-checks";

interface EmailNotesProps {
  kind: EmailKind;
  invoice: InvoiceDetail;
  system: SystemInfo;
  onEdit?: () => void;
}

export function EmailNotes({ kind, invoice, system, onEdit }: EmailNotesProps) {
  const missing = invoice.status === "draft" ? missingSenderDetails(invoice.sender) : null;
  const them = missing?.includes(" and ") ? "them" : "it";
  return (
    <>
      {system.email.configured && system.demo && (
        <Warning>
          This is sample data, so nothing can be emailed. Clear it to send real invoices.
        </Warning>
      )}
      {kind === "send" && isLateBeforeSending(invoice, system.today) && (
        <Warning
          action={
            onEdit && (
              <Button variant="outline" onClick={onEdit}>
                Change the dates
              </Button>
            )
          }
        >
          This invoice was due {fmtDate(invoice.paymentDue)}, so it is already late when it arrives.
        </Warning>
      )}
      {missing && (
        <p className="text-[13px] text-ink-2">
          Your {missing} not on this invoice.{" "}
          <Link
            to="/settings?tab=business"
            className="font-medium text-primary underline underline-offset-4"
          >
            Add {them} in Settings
          </Link>{" "}
          if your client needs {them}.
        </p>
      )}
    </>
  );
}

function Warning({ action, children }: { action?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-status-pending-bg px-4 py-3 text-[13px] text-status-pending-fg">
      <p className="min-w-0 flex-1 basis-56">{children}</p>
      {action}
    </div>
  );
}
