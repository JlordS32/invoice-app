import type {
  AccentId,
  DensityId,
  FontId,
  HeaderStyleId,
  LogoPositionId,
  NumberStyleId,
  PaperSizeId,
  SegmentOption,
  SurfaceId,
  TemplateConfig,
} from "../types/template";

export const TEMPLATE_LS_KEY = "ledger:template:config";

export const TEMPLATE_DEFAULTS: TemplateConfig = {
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
  showTaxBreakdown: true,
  showSignature: false,
  showDates: true,
  paperSize: "a4",
  footerNote: "Thank you for the continued partnership.",
  paymentReminder:
    "Payment is due within terms above. Late payments accrue 1.5% per month after 14 days.",
};

export const ACCENT_OPTIONS: AccentId[] = [
  "#7C5DFA",
  "#0EA5E9",
  "#1F9D75",
  "#F97316",
  "#E11D74",
  "#111827",
];

export const SURFACE_OPTIONS: SegmentOption<SurfaceId>[] = [
  { id: "white", label: "White" },
  { id: "cream", label: "Cream" },
  { id: "pale", label: "Pale" },
];

export const PAPER_SIZE_OPTIONS: SegmentOption<PaperSizeId>[] = [
  { id: "a4", label: "A4" },
  { id: "letter", label: "Letter" },
  { id: "legal", label: "Legal" },
];

export const LOGO_POSITION_OPTIONS: SegmentOption<LogoPositionId>[] = [
  { id: "left", label: "Left" },
  { id: "center", label: "Center" },
  { id: "right", label: "Right" },
];

export const DENSITY_OPTIONS: SegmentOption<DensityId>[] = [
  { id: "compact", label: "Compact" },
  { id: "standard", label: "Standard" },
  { id: "airy", label: "Airy" },
];

export const FONT_OPTIONS: SegmentOption<FontId>[] = [
  { id: "inter", label: "Sans" },
  { id: "serif", label: "Serif" },
  { id: "mono", label: "Mono" },
];

export const NUMBER_STYLE_OPTIONS: SegmentOption<NumberStyleId>[] = [
  { id: "mono", label: "Mono" },
  { id: "display", label: "Display" },
];

export const HEADER_STYLE_OPTIONS: SegmentOption<HeaderStyleId>[] = [
  { id: "band", label: "Banded" },
  { id: "rail", label: "Side rail" },
  { id: "minimal", label: "Minimal" },
];

export const HEADING_FONT_STACK: Record<FontId, string> = {
  inter: '"Inter Variable", "Inter", system-ui, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: '"JetBrains Mono Variable", ui-monospace, monospace',
};

export const BODY_FONT_STACK: Record<FontId, string> = HEADING_FONT_STACK;

export const NUMBER_FONT_STACK: Record<NumberStyleId, string> = {
  mono: '"JetBrains Mono Variable", ui-monospace, monospace',
  display: '"Inter Variable", "Inter", system-ui, sans-serif',
};

export const SURFACE_COLOR: Record<SurfaceId, string> = {
  white: "#FFFFFF",
  cream: "#FBF7EE",
  pale: "#F3F2F8",
};

export const PAPER_ASPECT_RATIO: Record<PaperSizeId, string> = {
  a4: "1 / 1.414",
  letter: "8.5 / 11",
  legal: "8.5 / 14",
};

export const TAX_RATE = 0.1;
