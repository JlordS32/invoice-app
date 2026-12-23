import type { Settings, TemplateSettings } from "@shared/contract";
import { PAPER_SIZE_OPTIONS } from "../constants/template";
import { TemplateCanvas } from "./template-canvas";

interface TemplatePreviewAreaProps {
  cfg: TemplateSettings;
  settings: Settings;
}

export function TemplatePreviewArea({ cfg, settings }: TemplatePreviewAreaProps) {
  const paper = PAPER_SIZE_OPTIONS.find((option) => option.id === cfg.paperSize);
  return (
    <section aria-label="Live preview" className="flex min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-3 px-1 text-xs text-muted-foreground">
        <span>Sample client and items</span>
        <span>{paper?.label}</span>
      </div>
      <div
        role="img"
        aria-label="Your invoice design with a sample client"
        className="flex items-start justify-center rounded-xl border border-border bg-surface-hover p-3 sm:p-8"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, var(--border-strong) 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      >
        <div aria-hidden className="flex w-full min-w-0 justify-center">
          <TemplateCanvas cfg={cfg} settings={settings} />
        </div>
      </div>
    </section>
  );
}
