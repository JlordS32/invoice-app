import type { TemplateConfig } from "../types/template";
import { SAMPLE_INVOICE } from "../constants/sample";
import { TemplateCanvas } from "./template-canvas";

const PAPER_SIZE_LABEL: Record<TemplateConfig["paperSize"], string> = {
  a4: "A4",
  letter: "LETTER",
  legal: "LEGAL",
};

interface TemplatePreviewAreaProps {
  cfg: TemplateConfig;
}

export function TemplatePreviewArea({ cfg }: TemplatePreviewAreaProps) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <span className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
          LIVE PREVIEW · {PAPER_SIZE_LABEL[cfg.paperSize]} · 1 PAGE
        </span>
        <span className="text-xs">
          <span className="text-muted-foreground">Sample · </span>
          <span className="font-mono text-foreground">#{SAMPLE_INVOICE.id}</span>
        </span>
      </div>
      <div
        className="flex min-h-[600px] items-start justify-center rounded-xl border border-border bg-muted p-8"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      >
        <TemplateCanvas cfg={cfg} />
      </div>
    </section>
  );
}
