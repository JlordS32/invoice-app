const WHITE = "#FFFFFF";
const BLACK = "#000000";
const MIN_CONTRAST = 4.5;
const DARKEN_STEP = 0.98;
const NEARLY_READABLE = 4;

export const PAPER_INK = {
  strong: "#18181B",
  body: "#3F3F46",
  label: "#55555F",
  rule: "#D9D9DE",
  void: "#A32020",
} as const;

const channels = (hex: string): number[] => {
  const plain = hex.replace("#", "");
  const full = plain.length === 3 ? [...plain].map((c) => c + c).join("") : plain;
  const value = /^[0-9a-f]{6}$/i.test(full) ? full : "000000";
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
};

const luminance = (hex: string): number => {
  const [r, g, b] = channels(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const darken = (hex: string): string =>
  `#${channels(hex)
    .map((c) =>
      Math.floor(c * DARKEN_STEP)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

export const readableOn = (color: string, surface: string): string => {
  let result = color;
  while (contrast(result, surface) < MIN_CONTRAST) result = darken(result);
  return result;
};

export const headerColors = (accent: string): { background: string; ink: string } =>
  contrast(WHITE, accent) >= NEARLY_READABLE
    ? { background: readableOn(accent, WHITE), ink: WHITE }
    : { background: accent, ink: BLACK };
