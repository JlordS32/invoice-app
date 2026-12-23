const PLAIN = /^\d*(\.\d*)?$/;
const GROUPED = /^\d{1,3}(,\d{3})+(\.\d*)?$/;

export const parseDecimal = (text: string, maxDecimals: number): number | null => {
  const trimmed = text.trim().replace(/^\$/, "").trim();
  if (!/\d/.test(trimmed)) return null;
  if (!PLAIN.test(trimmed) && !GROUPED.test(trimmed)) return null;
  const plain = trimmed.replaceAll(",", "");
  const decimals = plain.split(".")[1]?.length ?? 0;
  return decimals > maxDecimals ? null : Number(plain);
};

const MINUS = /^(\$?)\s*[-\u2212]\s*/;

export const parsePrice = (text: string, maxDecimals: number): number | null => {
  const trimmed = text.trim();
  if (!MINUS.test(trimmed)) return parseDecimal(trimmed, maxDecimals);
  const size = parseDecimal(trimmed.replace(MINUS, "$1"), maxDecimals);
  return size === null || size === 0 ? size : -size;
};

export const toPriceText = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(2));
