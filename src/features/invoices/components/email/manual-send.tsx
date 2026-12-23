import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, Download, Mail } from "lucide-react";
import { toast } from "sonner";
import type { InvoiceDetail } from "@shared/contract";
import { ProblemNote } from "@/components/drawer";
import { Button } from "@/components/ui/button";
import { useManualSend } from "../../hooks/use-manual-send";
import { mailtoUrl, type EmailKind } from "../../utils/email-text";
import { openPrintPage } from "../../utils/pdf";

interface ManualSendProps {
  kind: EmailKind;
  invoice: InvoiceDetail;
  hasPdf: boolean;
  mail: { to: string; cc: string; subject: string; body: string };
  onDone: () => void;
}

const fileStep = (isDraft: boolean, hasPdf: boolean) => {
  const file = hasPdf ? "download the PDF" : "save it as a PDF from the print window";
  return isDraft
    ? `Give it a number and ${file}. The invoice then counts as issued.`
    : `${file[0].toUpperCase()}${file.slice(1)}.`;
};

const fileStatus = (isWorking: boolean, hasFile: boolean, hasPdf: boolean) => {
  if (isWorking) return hasPdf ? "Making the PDF..." : "Opening the print window...";
  return hasFile && hasPdf ? "PDF downloaded." : "";
};

export function ManualSend({ kind, invoice, hasPdf, mail, onDone }: ManualSendProps) {
  const { getFile, isWorking, hasFile, issueError, pdfError } = useManualSend(invoice, hasPdf);
  const isDraft = invoice.status === "draft";
  const finish = () => {
    toast.success(
      kind === "remind"
        ? "Done. The reminder went from your own mail app."
        : `${invoice.number ?? "Invoice"} is marked as sent.`,
    );
    onDone();
  };
  return (
    <section
      aria-label="Send it yourself"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface-sunken p-4"
    >
      <div className="text-[13px] leading-relaxed">
        <p className="font-medium">Email isn't set up, so you send this one yourself.</p>
        <p className="text-ink-2">
          Three steps, or{" "}
          <Link to="/settings" className="text-primary underline underline-offset-4">
            set up email in Settings
          </Link>
          .
        </p>
      </div>
      <ol className="flex flex-col gap-4 text-[13px]">
        <Step index={1} text={fileStep(isDraft, hasPdf)}>
          <Button variant={hasFile ? "outline" : "default"} disabled={isWorking} onClick={getFile}>
            <Download aria-hidden />
            {isDraft ? "Number and PDF" : "Download PDF"}
          </Button>
        </Step>
        <p role="status" className="pl-9 text-muted-foreground empty:hidden">
          {fileStatus(isWorking, hasFile, hasPdf)}
        </p>
        <ProblemNote error={issueError ?? pdfError} />
        {pdfError && (
          <Button variant="outline" className="self-start" onClick={() => openPrintPage(invoice.id)}>
            Print it instead
          </Button>
        )}
        <Step index={2} text="Open the message in your mail app, attach the PDF and send it.">
          <Button variant={hasFile ? "default" : "outline"} disabled={isDraft} asChild={!isDraft}>
            {isDraft ? (
              <MailLabel />
            ) : (
              <a href={mailtoUrl(mail)}>
                <MailLabel />
              </a>
            )}
          </Button>
        </Step>
        <Step index={3} text="Come back here when it's gone.">
          <Button variant="outline" disabled={isDraft} onClick={finish}>
            <Check aria-hidden />I sent it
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

function Step({ index, text, children }: { index: number; text: string; children: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <span className="flex min-w-0 flex-1 basis-56 items-start gap-3">
        <span
          aria-hidden
          className="grid size-6 shrink-0 place-items-center rounded-full border border-border bg-card font-mono text-xs"
        >
          {index}
        </span>
        <span className="pt-0.5">{text}</span>
      </span>
      <div className="max-sm:pl-9">{children}</div>
    </li>
  );
}
