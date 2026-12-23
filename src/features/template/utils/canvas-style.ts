import type { CSSProperties } from "react";
import type { TemplateSettings } from "@shared/contract";
import { BODY_FONT_STACK, HEADING_FONT_STACK, NUMBER_FONT_STACK } from "../constants/template";
import { spacingOf } from "./paper-spacing";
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

const RAIL_WIDTH = "8px";
const PAGE_MARGIN = "12mm";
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
    fontSize: spacingOf(cfg).fontSize,
    lineHeight: 1.5,
    color: PAPER_INK.strong,
    backgroundColor: surface,
    backgroundImage: cfg.headerStyle === "rail" ? railOf(cfg.accent) : undefined,
    printColorAdjust: "exact",
  };
};

const cssString = (text: string) =>
  `"${text.replace(/["\\<>]/g, "").replace(/[\n\r\f]/g, " ")}"`;

const RAIL_BOXES = ["top-left-corner", "left-middle", "bottom-left-corner"];

const railBoxes = (accent: string) =>
  RAIL_BOXES.map((box) => `@${box} { content: ""; height: 100%; background: ${accent}; }`).join("\n  ");

export const buildPageCss = (cfg: TemplateSettings, label: string): string => {
  const surface = SURFACES[cfg.surface];
  const hasRail = cfg.headerStyle === "rail";
  const railWidth = hasRail ? RAIL_WIDTH : "0px";
  return `
@page {
  size: ${PAPER_SIZE[cfg.paperSize].css};
  margin: ${PAGE_MARGIN} 0 ${PAGE_MARGIN} ${railWidth};
  background: ${surface};
  ${hasRail ? railBoxes(cfg.accent) : ""}
  @bottom-right {
    content: ${cssString(`${label} - page `)} counter(page) " of " counter(pages);
    font: 10px ${MONO_STACK};
    color: ${PAPER_INK.label};
    padding-right: 44px;
  }
}
@page :first { margin-top: 0; }
@media print {
  html:root { background: ${surface} !important; }
  html:root body { background: transparent !important; margin: 0; }
  html:root article { background: transparent !important; margin-left: -${railWidth}; }
}`;
};
