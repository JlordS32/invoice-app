import type { CSSProperties } from "react";
import type { TemplateSettings } from "@shared/contract";
import { BODY_FONT_STACK, HEADING_FONT_STACK, NUMBER_FONT_STACK } from "../constants/template";
import { PAPER_INK, headerColors, readableOn } from "./contrast";

const SURFACES: Record<TemplateSettings["surface"], string> = {
  white: "#FFFFFF",
  cream: "#FBF7EE",
  pale: "#F3F2F8",
};

export const PAPER_SIZE: Record<
  TemplateSettings["paperSize"],
  { css: string; width: number; height: number }
> = {
  a4: { css: "A4", width: 794, height: 1123 },
  letter: { css: "letter", width: 816, height: 1056 },
  legal: { css: "legal", width: 816, height: 1344 },
};

const railOf = (accent: string) =>
  `linear-gradient(to right, ${accent} ${RAIL_WIDTH}, transparent ${RAIL_WIDTH})`;

const RAIL_WIDTH = "7px";
const RAIL_BOX_WIDTH = "20px";
const PAGE_MARGIN = "16mm";
const MONO_STACK = NUMBER_FONT_STACK.mono;

type PaperStyle = CSSProperties & Record<`--paper-${string}`, string>;

export const buildCanvasStyle = (cfg: TemplateSettings): PaperStyle => {
  const surface = SURFACES[cfg.surface];
  const header = headerColors(cfg.accent);
  return {
    "--paper-accent": header.background,
    "--paper-on-accent": header.ink,
    "--paper-accent-text": readableOn(cfg.accent, surface),
    "--paper-h-font": HEADING_FONT_STACK[cfg.headingFont],
    "--paper-num-font": NUMBER_FONT_STACK[cfg.numberStyle],
    "--paper-label-font": MONO_STACK,
    fontFamily: BODY_FONT_STACK[cfg.bodyFont],
    fontSize: DENSITY_SPEC[cfg.density].fontSize,
    lineHeight: 1.5,
    color: PAPER_INK.strong,
    backgroundColor: surface,
    backgroundImage: cfg.headerStyle === "rail" ? railOf(cfg.accent) : undefined,
    printColorAdjust: "exact",
  };
};

const cssString = (text: string) =>
  `"${text.replace(/["\\<>]/g, "").replace(/[\n\r\f]/g, " ")}"`;

const railEnds = (accent: string) =>
  ["top-left", "bottom-left"]
    .map((box) => `@${box} { content: ""; width: ${RAIL_BOX_WIDTH}; background: ${railOf(accent)}; }`)
    .join("\n  ");

export const buildPageCss = (cfg: TemplateSettings, label: string): string => {
  const surface = SURFACES[cfg.surface];
  const hasRail = cfg.headerStyle === "rail";
  const rail = hasRail ? `${railOf(cfg.accent)} ` : "";
  return `
@page {
  size: ${PAPER_SIZE[cfg.paperSize].css};
  margin: ${PAGE_MARGIN} 0;
  background: ${rail}${surface};
  ${hasRail ? railEnds(cfg.accent) : ""}
  @bottom-right {
    content: ${cssString(`${label} - page `)} counter(page) " of " counter(pages);
    font: 10px ${MONO_STACK};
    color: ${PAPER_INK.label};
    padding-right: 44px;
  }
}
@page :first { margin-top: 0; }
@media print {
  html:root { background: ${rail}${surface} !important; }
  html:root body { background: transparent !important; margin: 0; }
  html:root article { background: transparent !important; }
}`;
};

interface DensitySpec {
  fontSize: string;
  headPadY: string;
  headPadYBand: string;
  sectionGap: string;
  itemsRowPadY: string;
}

export const DENSITY_SPEC: Record<TemplateSettings["density"], DensitySpec> = {
  compact: {
    fontSize: "11px",
    headPadY: "30px 44px 16px",
    headPadYBand: "28px 44px 22px",
    sectionGap: "18px",
    itemsRowPadY: "6px",
  },
  standard: {
    fontSize: "12px",
    headPadY: "40px 44px 22px",
    headPadYBand: "38px 44px 30px",
    sectionGap: "26px",
    itemsRowPadY: "10px",
  },
  airy: {
    fontSize: "12.5px",
    headPadY: "52px 44px 30px",
    headPadYBand: "52px 44px 38px",
    sectionGap: "36px",
    itemsRowPadY: "14px",
  },
};
