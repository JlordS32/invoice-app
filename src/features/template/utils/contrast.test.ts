import { describe, expect, it } from "vitest";
import { PAPER_INK, contrast, headerColors, readableOn } from "./contrast";

const ACCENTS = ["#7C5DFA", "#0EA5E9", "#1F9D75", "#F97316", "#E11D74", "#111827", "#FFFF00", "#777777"];
const SURFACES = ["#FFFFFF", "#FBF7EE", "#F3F2F8"];

describe("paper contrast", () => {
  it("keeps header text readable on every accent", () => {
    for (const accent of ACCENTS) {
      const { background, ink } = headerColors(accent);
      expect(contrast(ink, background)).toBeGreaterThanOrEqual(4.5);
    }
    expect(headerColors("#7C5DFA").ink).toBe("#FFFFFF");
  });

  it("darkens the accent until it reads as text on every surface", () => {
    for (const accent of ACCENTS) {
      for (const surface of SURFACES) {
        expect(contrast(readableOn(accent, surface), surface)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps labels and body text readable on every surface", () => {
    for (const surface of SURFACES) {
      for (const ink of [PAPER_INK.strong, PAPER_INK.body, PAPER_INK.label, PAPER_INK.void]) {
        expect(contrast(ink, surface)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
