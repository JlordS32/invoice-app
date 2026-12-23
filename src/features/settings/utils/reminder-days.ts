export const parseDays = (text: string): number[] =>
  text
    .split(/[,\s]+/)
    .filter(Boolean)
    .map(Number);

export const printDays = (days: number[]): string => days.join(", ");

export const tidyDays = (days: number[]): number[] =>
  [...new Set(days)].sort((a, b) => a - b);
