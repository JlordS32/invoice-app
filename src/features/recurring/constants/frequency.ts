import { FREQUENCIES, type Frequency } from "@shared/contract";

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  weekly: "Every week",
  fortnightly: "Every two weeks",
  monthly: "Every month",
  quarterly: "Every three months",
  yearly: "Every year",
};

export const FREQUENCY_OPTIONS = FREQUENCIES.map((value) => ({
  value,
  label: FREQUENCY_LABELS[value],
}));

export const FREQUENCY_DAYS: Partial<Record<Frequency, number>> = { weekly: 7, fortnightly: 14 };

export const FREQUENCY_MONTHS: Partial<Record<Frequency, number>> = {
  monthly: 1,
  quarterly: 3,
  yearly: 12,
};
