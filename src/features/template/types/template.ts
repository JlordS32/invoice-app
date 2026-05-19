export type AccentId = string;

export type SurfaceId = "white" | "cream" | "pale";
export type HeaderStyleId = "band" | "rail" | "minimal";
export type LogoPositionId = "left" | "center" | "right";
export type DensityId = "compact" | "standard" | "airy";
export type FontId = "inter" | "serif" | "mono";
export type NumberStyleId = "mono" | "display";
export type PaperSizeId = "a4" | "letter" | "legal";

export interface TemplateConfig {
  accent: AccentId;
  surface: SurfaceId;
  headerStyle: HeaderStyleId;
  logoPosition: LogoPositionId;
  density: DensityId;
  headingFont: FontId;
  bodyFont: FontId;
  numberStyle: NumberStyleId;
  showLogo: boolean;
  showBank: boolean;
  showNotes: boolean;
  showTaxBreakdown: boolean;
  showSignature: boolean;
  showDates: boolean;
  paperSize: PaperSizeId;
  footerNote: string;
  paymentReminder: string;
}

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
}
