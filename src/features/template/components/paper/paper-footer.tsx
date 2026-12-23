import type { InvoiceDetail, TemplateSettings } from "@shared/contract";
import { spacingOf } from "../../utils/paper-spacing";
import { PAPER_INK } from "../../utils/contrast";
import { PaperLabel } from "./paper-text";

interface PaperFooterProps {
  cfg: TemplateSettings;
  invoice: InvoiceDetail;
  signatory: string;
}

export function PaperNotes({ cfg, invoice }: Omit<PaperFooterProps, "signatory">) {
  return (
    <div className="px-11" style={{ paddingTop: spacingOf(cfg).sectionGap }}>
      <PaperLabel className="[break-after:avoid]">Notes</PaperLabel>
      <p
        className="text-[11.5px] leading-[1.6] [overflow-wrap:anywhere] whitespace-pre-line"
        style={{ color: PAPER_INK.body }}
      >
        {invoice.notes}
      </p>
    </div>
  );
}

export function ClosingLine({ cfg, signatory }: Omit<PaperFooterProps, "invoice">) {
  if (!cfg.footerNote && !cfg.showSignature) return null;
  return (
    <div
      className="mt-4 flex break-inside-avoid items-end justify-between gap-6 pt-3.5"
      style={{ borderTop: `1px solid ${PAPER_INK.rule}` }}
    >
      <p
        className="min-w-0 flex-1 text-[12.5px] italic [overflow-wrap:anywhere] whitespace-pre-line"
        style={{ fontFamily: "var(--paper-h-font)", color: PAPER_INK.body }}
      >
        {cfg.footerNote}
      </p>
      {cfg.showSignature && (
        <div className="w-[220px] shrink-0">
          <div className="mb-1.5 h-8" style={{ borderBottom: `1px solid ${PAPER_INK.strong}` }} />
          <div className="text-[10px] [overflow-wrap:anywhere]" style={{ color: PAPER_INK.label }}>
            Signed{signatory ? ` by ${signatory}` : ""}
          </div>
        </div>
      )}
    </div>
  );
}
