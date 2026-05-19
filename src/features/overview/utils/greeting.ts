import { HOUR_EVENING, HOUR_LATE_NIGHT, HOUR_NOON } from "../constants/overview";

export const buildGreeting = (hour: number): string => {
  if (hour < HOUR_LATE_NIGHT) return "Working late,";
  if (hour < HOUR_NOON) return "Good morning,";
  if (hour < HOUR_EVENING) return "Good afternoon,";
  return "Good evening,";
};

export const currentMonthLabel = (now: Date = new Date()): string =>
  now.toLocaleDateString("en-AU", { month: "long", year: "numeric" });
