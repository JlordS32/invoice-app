import type { TemplateSettings } from "@shared/contract";
import type { SaveDiff } from "@/components/data-table";
import { ACCENT_OPTIONS } from "../constants/template";

const SECTION = "Template";

const FIELD_LABELS: Record<keyof TemplateSettings, string> = {
  accent: "Accent colour",
  surface: "Paper surface",
  headerStyle: "Header style",
  logoPosition: "Logo position",
  density: "Spacing",
  headingFont: "Heading font",
  bodyFont: "Body font",
  numberStyle: "Amounts",
  showLogo: "Show logo",
  showBank: "Show payment details",
  showNotes: "Show notes",
  showSignature: "Show signature",
  showDates: "Show dates",
  paperSize: "Paper size",
  footerNote: "Footer note",
};

function formatValue(value: unknown): string {
  if (typeof value === "boolean") return value ? "On" : "Off";
  if (value === null || value === undefined) return "(empty)";
  const accent = ACCENT_OPTIONS.find((option) => option.value === value);
  if (accent) return accent.name;
  if (typeof value === "string") return value.length === 0 ? "(empty)" : value;
  return String(value);
}

export function buildTemplateDiffs(
  persisted: TemplateSettings,
  draft: TemplateSettings,
): SaveDiff[] {
  const out: SaveDiff[] = [];
  for (const key of Object.keys(FIELD_LABELS) as Array<keyof TemplateSettings>) {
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
