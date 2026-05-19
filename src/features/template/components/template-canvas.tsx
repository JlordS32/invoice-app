import { SAMPLE_INVOICE } from "../constants/sample";
import { buildCanvasStyle, DENSITY_SPEC } from "../utils/canvas-style";
import type { TemplateConfig } from "../types/template";
import { PaperAddresses } from "./paper/paper-addresses";
import { PaperFooter } from "./paper/paper-footer";
import { PaperHeader } from "./paper/paper-header";
import { PaperItems } from "./paper/paper-items";
import { PaperTotals } from "./paper/paper-totals";

interface TemplateCanvasProps {
  cfg: TemplateConfig;
}

export function TemplateCanvas({ cfg }: TemplateCanvasProps) {
  const style = buildCanvasStyle(cfg);
  const density = DENSITY_SPEC[cfg.density];
  const subtotal = SAMPLE_INVOICE.items.reduce((sum, item) => sum + item.total, 0);

  return (
    <div
      className="relative flex w-full max-w-[760px] flex-col overflow-hidden rounded-[4px] shadow-[0_24px_60px_-16px_rgba(12,14,22,0.22),0_8px_28px_-8px_rgba(12,14,22,0.14)]"
      style={{ ...style, fontSize: density.fontSize, color: "#18181B" }}
    >
      {cfg.headerStyle === "rail" && (
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 z-10 w-1.5"
          style={{ background: "var(--paper-accent)" }}
        />
      )}
      <PaperHeader cfg={cfg} invoiceId={SAMPLE_INVOICE.id} />
      <PaperAddresses invoice={SAMPLE_INVOICE} cfg={cfg} />
      <PaperItems invoice={SAMPLE_INVOICE} cfg={cfg} />
      <PaperTotals subtotal={subtotal} cfg={cfg} />
      <PaperFooter cfg={cfg} />
    </div>
  );
}
