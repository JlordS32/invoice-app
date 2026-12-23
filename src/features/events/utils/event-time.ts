import { dayInZone, daysBetween, timeInZone } from "@/lib/date";
import { fmtDate } from "@/lib/format";

export const eventTime = (moment: number, today: string, timeZone: string): string => {
  const day = dayInZone(moment, timeZone);
  const time = timeInZone(moment, timeZone);
  const age = daysBetween(day, today);
  if (age === 0) return `Today, ${time}`;
  if (age === 1) return `Yesterday, ${time}`;
  return `${fmtDate(day)}, ${time}`;
};
