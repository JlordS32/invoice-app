import type { SaveDiff } from "@/components/data-table";
import type { TemplateConfig } from "../types/template";

const SECTION = "Template";

const FIELD_LABELS: Record<keyof TemplateConfig, string> = {
  accent: "Accent colour",
  surface: "Paper surface",
  headerStyle: "Header style",
  logoPosition: "Logo position",
  density: "Density",
  headingFont: "Heading font",
  bodyFont: "Body font",
  numberStyle: "Number style",
  showLogo: "Show logo",
  showBank: "Show bank",
  showNotes: "Show notes",
  showTaxBreakdown: "Show tax breakdown",
  showSignature: "Show signature",
  showDates: "Show dates",
  paperSize: "Paper size",
  footerNote: "Footer note",
  paymentReminder: "Payment reminder",
};

function formatValue(value: unknown): string {
  if (typeof value === "boolean") return value ? "On" : "Off";
  if (value === null || value === undefined) return "(empty)";
  if (typeof value === "string") return value.length === 0 ? "(empty)" : value;
  return String(value);
}

export function buildTemplateDiffs(
  persisted: TemplateConfig,
  draft: TemplateConfig,
): SaveDiff[] {
  const out: SaveDiff[] = [];
  for (const key of Object.keys(FIELD_LABELS) as Array<keyof TemplateConfig>) {
    const prev = persisted[key];
    const next = draft[key];
    if (prev === next) continue;
    out.push({
      section: SECTION,
      label: FIELD_LABELS[key],
      before: formatValue(prev),
      after: formatValue(next),
    });
  }
  return out;
}
