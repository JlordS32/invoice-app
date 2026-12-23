import type { TemplateSettings } from "@shared/contract";
import type { SegmentOption } from "@/components/form";

type Options<K extends keyof TemplateSettings> = SegmentOption<TemplateSettings[K] & string>[];

export const TEMPLATE_DEFAULTS: TemplateSettings = {
  accent: "#7C5DFA",
  surface: "white",
  headerStyle: "band",
  logoPosition: "left",
  density: "standard",
  headingFont: "inter",
  bodyFont: "inter",
  numberStyle: "mono",
  showLogo: true,
  showBank: true,
  showNotes: true,
  showSignature: false,
  showDates: true,
  paperSize: "a4",
  footerNote: "Thank you for the continued partnership.",
};

export const ACCENT_OPTIONS = [
  { value: "#7C5DFA", name: "Purple" },
  { value: "#0EA5E9", name: "Blue" },
  { value: "#1F9D75", name: "Green" },
  { value: "#F97316", name: "Orange" },
  { value: "#E11D74", name: "Pink" },
  { value: "#111827", name: "Black" },
];

export const SURFACE_OPTIONS: Options<"surface"> = [
  { id: "white", label: "White" },
  { id: "cream", label: "Cream" },
  { id: "pale", label: "Pale" },
];

export const PAPER_SIZE_OPTIONS: Options<"paperSize"> = [
  { id: "a4", label: "A4" },
  { id: "letter", label: "Letter" },
  { id: "legal", label: "Legal" },
];

export const LOGO_POSITION_OPTIONS: Options<"logoPosition"> = [
  { id: "left", label: "Left" },
  { id: "center", label: "Centre" },
  { id: "right", label: "Right" },
];

export const DENSITY_OPTIONS: Options<"density"> = [
  { id: "compact", label: "Compact" },
  { id: "standard", label: "Standard" },
  { id: "airy", label: "Roomy" },
];

export const FONT_OPTIONS: Options<"headingFont"> = [
  { id: "inter", label: "Sans" },
  { id: "serif", label: "Serif" },
  { id: "mono", label: "Mono" },
];

export const NUMBER_STYLE_OPTIONS: Options<"numberStyle"> = [
  { id: "mono", label: "Mono" },
  { id: "display", label: "Sans" },
];

export const HEADER_STYLE_OPTIONS: Options<"headerStyle"> = [
  { id: "band", label: "Banded" },
  { id: "rail", label: "Side rail" },
  { id: "minimal", label: "Minimal" },
];

export const HEADING_FONT_STACK: Record<TemplateSettings["headingFont"], string> = {
  inter: '"Inter Variable", "Inter", system-ui, sans-serif',
  serif: '"Source Serif 4 Variable", Georgia, "Times New Roman", serif',
  mono: '"JetBrains Mono Variable", ui-monospace, monospace',
};

export const BODY_FONT_STACK: Record<TemplateSettings["headingFont"], string> = HEADING_FONT_STACK;

export const NUMBER_FONT_STACK: Record<TemplateSettings["numberStyle"], string> = {
  mono: '"JetBrains Mono Variable", ui-monospace, monospace',
  display: '"Inter Variable", "Inter", system-ui, sans-serif',
};
