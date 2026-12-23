import type { Frequency } from "@shared/contract";
import { addDays, isDay } from "@/lib/date";
import { FREQUENCY_DAYS, FREQUENCY_MONTHS } from "../constants/frequency";

const MONTHS_PER_YEAR = 12;
const LAST_DAYS = [31, 30, 29, 28];

const addMonths = (iso: string, months: number): string => {
  const [year, month, day] = iso.split("-").map(Number);
  const index = year * MONTHS_PER_YEAR + (month - 1) + months;
  const prefix = `${Math.floor(index / MONTHS_PER_YEAR)}-${String((index % MONTHS_PER_YEAR) + 1).padStart(2, "0")}`;
  const days = [day, ...LAST_DAYS.filter((last) => last < day)];
  const fits = days.map((d) => `${prefix}-${String(d).padStart(2, "0")}`).find(isDay);
  return fits ?? iso;
};

export const nextDateAfter = (start: string, frequency: Frequency, today: string): string => {
  if (!isDay(start)) return today;
  const days = FREQUENCY_DAYS[frequency];
  const months = FREQUENCY_MONTHS[frequency] ?? 1;
  const repeatAt = (step: number) =>
    days ? addDays(start, days * step) : addMonths(start, months * step);
  let step = 1;
  while (repeatAt(step) <= today) step += 1;
  return repeatAt(step);
};
