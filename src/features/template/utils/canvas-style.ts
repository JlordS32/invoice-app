import type { CSSProperties } from "react";
import {
  BODY_FONT_STACK,
  HEADING_FONT_STACK,
  NUMBER_FONT_STACK,
  PAPER_ASPECT_RATIO,
  SURFACE_COLOR,
} from "../constants/template";
import type { TemplateConfig } from "../types/template";

interface CanvasStyle extends CSSProperties {
  ["--paper-accent"]: string;
  ["--paper-h-font"]: string;
  ["--paper-body-font"]: string;
  ["--paper-num-font"]: string;
}

export function buildCanvasStyle(cfg: TemplateConfig): CanvasStyle {
  return {
    "--paper-accent": cfg.accent,
    "--paper-h-font": HEADING_FONT_STACK[cfg.headingFont],
    "--paper-body-font": BODY_FONT_STACK[cfg.bodyFont],
    "--paper-num-font": NUMBER_FONT_STACK[cfg.numberStyle],
    fontFamily: BODY_FONT_STACK[cfg.bodyFont],
    background: SURFACE_COLOR[cfg.surface],
    aspectRatio: PAPER_ASPECT_RATIO[cfg.paperSize],
  };
}

interface DensitySpec {
  fontSize: string;
  headPadY: string;
  headPadYBand: string;
  addressPadTop: string;
  itemsMarginTop: string;
  itemsRowPadY: string;
  footMarginBottom: string;
  footPadTop: string;
  footGap: string;
}

export const DENSITY_SPEC: Record<TemplateConfig["density"], DensitySpec> = {
  compact: {
    fontSize: "11px",
    headPadY: "22px 44px 16px",
    headPadYBand: "26px 44px 20px",
    addressPadTop: "20px",
    itemsMarginTop: "16px",
    itemsRowPadY: "8px",
    footMarginBottom: "24px",
    footPadTop: "18px",
    footGap: "10px",
  },
  standard: {
    fontSize: "12px",
    headPadY: "32px 44px 22px",
    headPadYBand: "36px 44px 28px",
    addressPadTop: "28px",
    itemsMarginTop: "22px",
    itemsRowPadY: "11px",
    footMarginBottom: "36px",
    footPadTop: "24px",
    footGap: "14px",
  },
  airy: {
    fontSize: "12.5px",
    headPadY: "44px 44px 30px",
    headPadYBand: "50px 44px 36px",
    addressPadTop: "36px",
    itemsMarginTop: "32px",
    itemsRowPadY: "14px",
    footMarginBottom: "44px",
    footPadTop: "32px",
    footGap: "18px",
  },
};
