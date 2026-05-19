import { TIMING } from "../constants/overview";

const DAYS_PER_WEEK = 7;
const DAYS_PER_MONTH_APPROX = 30;

export const relTime = (iso: string): string => {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  if (diff < 0) {
    return new Date(iso).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  }
  const days = Math.floor(diff / TIMING.msPerDay);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < DAYS_PER_WEEK) return `${days}d ago`;
  if (days < DAYS_PER_MONTH_APPROX)
    return `${Math.floor(days / DAYS_PER_WEEK)}w ago`;
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
};
