import { useMemo } from "react";
import "@fontsource-variable/source-serif-4/wght.css";
import "@fontsource-variable/source-serif-4/wght-italic.css";
import type { InvoiceDetail, Settings, TemplateSettings } from "@shared/contract";
import { buildSampleInvoice } from "../constants/sample";
import { PAPER_SIZE, buildCanvasStyle, buildPageCss } from "../utils/canvas-style";
import { PAPER_INK } from "../utils/contrast";
import { ClosingLine, PaperNotes } from "./paper/paper-footer";
import { PaperHeader } from "./paper/paper-header";
import { PaperItems } from "./paper/paper-items";
import { PaperParties } from "./paper/paper-parties";
import { PaperPayment } from "./paper/paper-payment";
import { PaperSummary } from "./paper/paper-summary";
import { PaperTotals } from "./paper/paper-totals";
import { useFitScale } from "./paper/use-fit-scale";

interface TemplateCanvasProps {
  cfg: TemplateSettings;
  settings: Settings;
  invoice?: InvoiceDetail;
  mode?: "screen" | "print";
}

export function TemplateCanvas({ mode = "screen", ...props }: TemplateCanvasProps) {
  return mode === "print" ? <PrintSheet {...props} /> : <ScreenSheet {...props} />;
}

type SheetProps = Omit<TemplateCanvasProps, "mode">;

function PrintSheet(props: SheetProps) {
  const size = PAPER_SIZE[props.cfg.paperSize];
  const { ref, scale } = useFitScale(size.width);
  const { number } = props.invoice ?? buildSampleInvoice(props.settings);
  const label = number ?? "Draft";
  return (
    <>
      <style>{buildPageCss(props.cfg, label)}</style>
      <div ref={ref} className="mx-auto w-full print:max-w-none!" style={{ maxWidth: size.width }}>
        <div className="print:w-auto! print:[zoom:1]!" style={{ width: size.width, zoom: scale }}>
          <Paper {...props} />
        </div>
      </div>
    </>
  );
}

function ScreenSheet(props: SheetProps) {
  const size = PAPER_SIZE[props.cfg.paperSize];
  const { ref, scale } = useFitScale(size.width);
  return (
    <div ref={ref} className="w-full min-w-0" style={{ maxWidth: size.width }}>
      <div
        className="rounded-[4px] shadow-[0_24px_60px_-16px_rgba(12,14,22,0.22),0_8px_28px_-8px_rgba(12,14,22,0.14)]"
        style={{ width: size.width, zoom: scale }}
      >
        <Paper {...props} minHeight={size.height} />
      </div>
    </div>
  );
}

function Paper({ cfg, settings, invoice, minHeight }: SheetProps & { minHeight?: number }) {
  const shown = useMemo(() => invoice ?? buildSampleInvoice(settings), [invoice, settings]);
  const withNotes = cfg.showNotes && Boolean(shown.notes);
  const closing = <ClosingLine cfg={cfg} signatory={settings.business.ownerName} />;
  return (
    <article style={{ ...buildCanvasStyle(cfg), minHeight }}>
      <PaperHeader cfg={cfg} invoice={shown} logo={settings.business.logo} />
      <PaperSummary invoice={shown} cfg={cfg} />
      {shown.status === "void" && (
        <p
          className="mx-11 mt-5 rounded-md border-2 px-4 py-2 text-[13px] font-semibold"
          style={{ color: PAPER_INK.void, borderColor: PAPER_INK.void }}
        >
          VOID - this invoice was cancelled. Please do not pay it.
        </p>
      )}
      <PaperParties invoice={shown} cfg={cfg} />
      <PaperItems invoice={shown} cfg={cfg}>
        <PaperTotals invoice={shown} />
        <PaperPayment cfg={cfg} invoice={shown} banking={settings.banking} />
        {!withNotes && closing}
      </PaperItems>
      {withNotes && <PaperNotes cfg={cfg} invoice={shown} />}
      <div className="px-11 pb-6 print:pb-0">{withNotes && closing}</div>
    </article>
  );
}
