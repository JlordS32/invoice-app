import type { TemplateSettings } from "@shared/contract";

interface PaperSpacing {
  fontSize: string;
  headPadY: string;
  headPadYBand: string;
  sectionGap: string;
  itemsRowPadY: string;
}

type Density = TemplateSettings["density"];

const TALL_PAPER: Record<Density, PaperSpacing> = {
  compact: {
    fontSize: "11px",
    headPadY: "30px 44px 16px",
    headPadYBand: "28px 44px 22px",
    sectionGap: "18px",
    itemsRowPadY: "6px",
  },
  standard: {
    fontSize: "12px",
    headPadY: "38px 44px 20px",
    headPadYBand: "36px 44px 28px",
    sectionGap: "25px",
    itemsRowPadY: "10px",
  },
  airy: {
    fontSize: "12.5px",
    headPadY: "44px 44px 26px",
    headPadYBand: "44px 44px 32px",
    sectionGap: "31px",
    itemsRowPadY: "13px",
  },
};

const LETTER_PAPER: Record<Density, PaperSpacing> = {
  compact: {
    fontSize: "11px",
    headPadY: "24px 44px 12px",
    headPadYBand: "22px 44px 18px",
    sectionGap: "14px",
    itemsRowPadY: "5px",
  },
  standard: {
    fontSize: "12px",
    headPadY: "28px 44px 14px",
    headPadYBand: "26px 44px 20px",
    sectionGap: "18px",
    itemsRowPadY: "8px",
  },
  airy: {
    fontSize: "12.5px",
    headPadY: "30px 44px 16px",
    headPadYBand: "28px 44px 22px",
    sectionGap: "22px",
    itemsRowPadY: "10px",
  },
};

export const spacingOf = ({
  density,
  paperSize,
}: Pick<TemplateSettings, "density" | "paperSize">): PaperSpacing =>
  (paperSize === "letter" ? LETTER_PAPER : TALL_PAPER)[density];
