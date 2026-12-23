import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, Download, Mail } from "lucide-react";
import { toast } from "sonner";
import type { InvoiceDetail } from "@shared/contract";
import { Button } from "@/components/ui/button";
import { useIssueInvoice } from "../../api/invoices";
import { mailtoUrl } from "../../utils/email-text";
import { downloadInvoice } from "../../utils/pdf";

interface ManualSendProps {
  invoice: InvoiceDetail;
  hasPdf: boolean;
  mail: { to: string; cc: string; subject: string; body: string };
}

export function ManualSend({ invoice, hasPdf, mail }: ManualSendProps) {
  const issue = useIssueInvoice();
  const isDraft = invoice.status === "draft";
  const markSent = () =>
    issue.mutate(invoice.id, {
      onSuccess: (sent) => toast.success(`${sent.number ?? "Invoice"} is marked as sent.`),
    });
  return (
    <section
      aria-label="Send it yourself"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface-sunken p-4"
    >
      <div className="text-[13px] leading-relaxed">
        <p className="font-medium">Email is not set up, so nothing is sent from here.</p>
        <p className="text-ink-2">
          Send it from your own mail app, or{" "}
          <Link to="/settings" className="text-primary underline underline-offset-4">
            set up email in Settings
          </Link>
          .
        </p>
      </div>
      <ol className="flex flex-col gap-3 text-[13px]">
        {isDraft && (
          <Step text="Mark it as sent first. That gives the invoice its number.">
            <Button size="sm" className="h-9 rounded-full" disabled={issue.isPending} onClick={markSent}>
              <Check aria-hidden />
              {issue.isPending ? "Working..." : "Mark as sent"}
            </Button>
          </Step>
        )}
        <Step text={hasPdf ? "Download the PDF." : "Save it as a PDF from the print window."}>
          <Button
            size="sm"
            variant="outline"
            className="h-9 rounded-full"
            disabled={isDraft}
            onClick={() => void downloadInvoice(invoice.id, hasPdf)}
          >
            <Download aria-hidden />
            Download PDF
          </Button>
        </Step>
        <Step text="Open the message in your mail app, and attach the PDF there.">
          <Button size="sm" variant="outline" className="h-9 rounded-full" disabled={isDraft} asChild={!isDraft}>
            {isDraft ? (
              <MailLabel />
            ) : (
              <a href={mailtoUrl(mail)}>
                <MailLabel />
              </a>
            )}
          </Button>
        </Step>
      </ol>
    </section>
  );
}

function MailLabel() {
  return (
    <>
      <Mail aria-hidden />
      Open mail app
    </>
  );
}

function Step({ text, children }: { text: string; children: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2">
      <span className="min-w-0 flex-1 basis-48">{text}</span>
      {children}
    </li>
  );
}
