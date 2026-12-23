const STEPS = [1, 2, 2.5, 5, 10];
const TICK_COUNT = 4;

export const axisTicks = (highest: number): number[] => {
  if (highest <= 0) return [0];
  const rough = highest / TICK_COUNT;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = (STEPS.find((s) => s * power >= rough) ?? 10) * power;
  const count = Math.ceil(highest / step - Number.EPSILON);
  return Array.from({ length: count + 1 }, (_, i) => i * step);
};
