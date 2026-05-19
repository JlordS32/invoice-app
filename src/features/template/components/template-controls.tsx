import { Textarea } from "@/components/ui/textarea";
import {
  ACCENT_OPTIONS,
  DENSITY_OPTIONS,
  FONT_OPTIONS,
  LOGO_POSITION_OPTIONS,
  NUMBER_STYLE_OPTIONS,
  PAPER_SIZE_OPTIONS,
  SURFACE_OPTIONS,
} from "../constants/template";
import type { TemplateConfig } from "../types/template";
import { HeaderStyleCards } from "./header-style-cards";
import { SegmentControl } from "./segment-control";
import { SwatchGrid } from "./swatch-grid";
import { ControlRow, TemplateControlSection } from "./template-control-section";
import { ToggleRow } from "./toggle-row";

interface TemplateControlsProps {
  cfg: TemplateConfig;
  update: <K extends keyof TemplateConfig>(key: K, value: TemplateConfig[K]) => void;
}

export function TemplateControls({ cfg, update }: TemplateControlsProps) {
  return (
    <aside className="flex flex-col gap-3 lg:sticky lg:top-2 lg:max-h-[calc(100vh-40px)] lg:overflow-y-auto lg:pr-1.5">
      <TemplateControlSection title="THEME" hint="Colour and overall style.">
        <ControlRow label="Accent">
          <SwatchGrid
            value={cfg.accent}
            options={ACCENT_OPTIONS}
            onChange={(v) => update("accent", v)}
          />
        </ControlRow>
        <ControlRow label="Paper">
          <SegmentControl
            value={cfg.surface}
            options={SURFACE_OPTIONS}
            onChange={(v) => update("surface", v)}
          />
        </ControlRow>
        <ControlRow label="Header" stack>
          <HeaderStyleCards
            value={cfg.headerStyle}
            accent={cfg.accent}
            onChange={(v) => update("headerStyle", v)}
          />
        </ControlRow>
      </TemplateControlSection>

      <TemplateControlSection title="LAYOUT" hint="Where things sit on the page.">
        <ControlRow label="Paper size">
          <SegmentControl
            value={cfg.paperSize}
            options={PAPER_SIZE_OPTIONS}
            onChange={(v) => update("paperSize", v)}
          />
        </ControlRow>
        <ControlRow label="Logo">
          <SegmentControl
            value={cfg.logoPosition}
            options={LOGO_POSITION_OPTIONS}
            onChange={(v) => update("logoPosition", v)}
          />
        </ControlRow>
        <ControlRow label="Density">
          <SegmentControl
            value={cfg.density}
            options={DENSITY_OPTIONS}
            onChange={(v) => update("density", v)}
          />
        </ControlRow>
      </TemplateControlSection>

      <TemplateControlSection title="TYPOGRAPHY">
        <ControlRow label="Headings">
          <SegmentControl
            value={cfg.headingFont}
            options={FONT_OPTIONS}
            onChange={(v) => update("headingFont", v)}
          />
        </ControlRow>
        <ControlRow label="Body">
          <SegmentControl
            value={cfg.bodyFont}
            options={FONT_OPTIONS}
            onChange={(v) => update("bodyFont", v)}
          />
        </ControlRow>
        <ControlRow label="Amounts">
          <SegmentControl
            value={cfg.numberStyle}
            options={NUMBER_STYLE_OPTIONS}
            onChange={(v) => update("numberStyle", v)}
          />
        </ControlRow>
      </TemplateControlSection>

      <TemplateControlSection title="SECTIONS" hint="Hide what you don't need.">
        <ToggleRow label="Studio logo" value={cfg.showLogo} onChange={(v) => update("showLogo", v)} />
        <ToggleRow label="Date block" value={cfg.showDates} onChange={(v) => update("showDates", v)} />
        <ToggleRow label="Bank details" value={cfg.showBank} onChange={(v) => update("showBank", v)} />
        <ToggleRow
          label="Tax breakdown"
          value={cfg.showTaxBreakdown}
          onChange={(v) => update("showTaxBreakdown", v)}
        />
        <ToggleRow
          label="Payment reminder"
          value={cfg.showNotes}
          onChange={(v) => update("showNotes", v)}
        />
        <ToggleRow
          label="Signature line"
          value={cfg.showSignature}
          onChange={(v) => update("showSignature", v)}
        />
      </TemplateControlSection>

      <TemplateControlSection title="COPY">
        <ControlRow label="Footer note" stack>
          <Textarea
            rows={2}
            value={cfg.footerNote}
            onChange={(e) => update("footerNote", e.target.value)}
          />
        </ControlRow>
        <ControlRow label="Payment reminder" stack>
          <Textarea
            rows={3}
            value={cfg.paymentReminder}
            onChange={(e) => update("paymentReminder", e.target.value)}
          />
        </ControlRow>
      </TemplateControlSection>
    </aside>
  );
}
