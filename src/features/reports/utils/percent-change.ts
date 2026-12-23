const PERCENT = 100;

export const percentChange = (now: number, before: number): number | null =>
  before > 0 ? Math.round(((now - before) / before) * PERCENT) : null;
