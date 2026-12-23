import { Link } from "react-router-dom";
import type { TemplateSettings } from "@shared/contract";
import {
  SegmentControl,
  SwitchField,
  TextAreaField,
  type SegmentOption,
} from "@/components/form";
import {
  ACCENT_OPTIONS,
  DENSITY_OPTIONS,
  FONT_OPTIONS,
  LOGO_POSITION_OPTIONS,
  NUMBER_STYLE_OPTIONS,
  PAPER_SIZE_OPTIONS,
  SURFACE_OPTIONS,
} from "../constants/template";
import { Button } from "@/components/ui/button";
import type { UpdateTemplate } from "../types/template";
import { HeaderStyleCards } from "./header-style-cards";
import { SwatchGrid } from "./swatch-grid";
import { ControlRow, TemplateControlSection } from "./template-control-section";

interface TemplateControlsProps {
  cfg: TemplateSettings;
  update: UpdateTemplate;
  onReset: () => void;
}

const SWITCHES = [
  { key: "showLogo", label: "Logo" },
  { key: "showDates", label: "Dates" },
  { key: "showBank", label: "Payment details" },
  { key: "showNotes", label: "Notes" },
  { key: "showSignature", label: "Signature line" },
] as const;

export function TemplateControls({ cfg, update, onReset }: TemplateControlsProps) {
  const segment = <K extends keyof TemplateSettings>(
    key: K,
    label: string,
    options: SegmentOption<TemplateSettings[K] & string>[],
  ) => (
    <ControlRow label={label}>
      <SegmentControl
        label={label}
        value={cfg[key] as TemplateSettings[K] & string}
        options={options}
        onChange={(value) => update(key, value)}
      />
    </ControlRow>
  );

  return (
    <div className="@container flex flex-col gap-3 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-32px)] lg:overflow-y-auto lg:pr-1.5">
      <TemplateControlSection title="Theme" hint="Colour and overall style.">
        <ControlRow label="Accent" stack>
          <SwatchGrid
            label="Accent colour"
            value={cfg.accent}
            options={ACCENT_OPTIONS}
            onChange={(v) => update("accent", v)}
          />
        </ControlRow>
        {segment("surface", "Paper", SURFACE_OPTIONS)}
        <ControlRow label="Header" stack>
          <HeaderStyleCards
            value={cfg.headerStyle}
            accent={cfg.accent}
            onChange={(v) => update("headerStyle", v)}
          />
        </ControlRow>
      </TemplateControlSection>

      <TemplateControlSection title="Layout" hint="Where things sit on the page.">
        {segment("paperSize", "Paper size", PAPER_SIZE_OPTIONS)}
        {segment("logoPosition", "Logo", LOGO_POSITION_OPTIONS)}
        {segment("density", "Spacing", DENSITY_OPTIONS)}
        <p className="text-xs text-muted-foreground">
          Add or change your logo in{" "}
          <Link
            to="/settings?tab=business"
            className="font-medium text-primary underline underline-offset-4"
          >
            Settings
          </Link>
          .
        </p>
      </TemplateControlSection>

      <TemplateControlSection title="Lettering">
        {segment("headingFont", "Headings", FONT_OPTIONS)}
        {segment("bodyFont", "Text", FONT_OPTIONS)}
        {segment("numberStyle", "Amounts", NUMBER_STYLE_OPTIONS)}
      </TemplateControlSection>

      <TemplateControlSection
        title="Sections"
        hint="Show or hide parts of the page. The amounts never change."
      >
        <div>
          {SWITCHES.map(({ key, label }) => (
            <SwitchField
              key={key}
              label={label}
              checked={cfg[key]}
              onChange={(value) => update(key, value)}
            />
          ))}
        </div>
      </TemplateControlSection>

      <TemplateControlSection title="Footer">
        <TextAreaField
          label="Footer note"
          hint="Printed at the bottom of every invoice."
          textarea={{ rows: 2, maxLength: 500 }}
          value={cfg.footerNote}
          onChange={(value) => update("footerNote", value)}
        />
      </TemplateControlSection>
      <Button variant="link" className="self-start text-muted-foreground" onClick={onReset}>
        Reset to default
      </Button>
    </div>
  );
}
