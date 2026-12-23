import type { Frequency } from "@shared/contract";
import { addDays, isDay } from "@/lib/date";
import { FREQUENCY_DAYS, FREQUENCY_MONTHS } from "../constants/frequency";

const MONTHS_PER_YEAR = 12;
const LAST_DAYS = [31, 30, 29, 28];

const LAST_DAY = 31;
export const MAX_DRAFTS = 400;

const addMonths = (iso: string, months: number, anchorDay?: number): string => {
  const [year, month, ownDay] = iso.split("-").map(Number);
  const day = anchorDay ?? ownDay;
  const index = year * MONTHS_PER_YEAR + (month - 1) + months;
  const prefix = `${Math.floor(index / MONTHS_PER_YEAR)}-${String((index % MONTHS_PER_YEAR) + 1).padStart(2, "0")}`;
  const days = [day, ...LAST_DAYS.filter((last) => last < day)];
  const fits = days.map((d) => `${prefix}-${String(d).padStart(2, "0")}`).find(isDay);
  return fits ?? iso;
};

const repeatFrom = (start: string, frequency: Frequency, anchorDay?: number) => {
  const days = FREQUENCY_DAYS[frequency];
  const months = FREQUENCY_MONTHS[frequency] ?? 1;
  return (step: number) =>
    step === 0
      ? start
      : days
        ? addDays(start, days * step)
        : addMonths(start, months * step, anchorDay);
};

export const nextDateAfter = (start: string, frequency: Frequency, today: string): string => {
  if (!isDay(start)) return today;
  const repeatAt = repeatFrom(start, frequency);
  let step = 1;
  while (repeatAt(step) <= today) step += 1;
  return repeatAt(step);
};

export interface Schedule {
  nextDate: string;
  endDate: string | null;
  frequency: Frequency;
}

const countDue = ({ nextDate, endDate, frequency }: Schedule, today: string, anchorDay?: number) => {
  const last = endDate && endDate < today ? endDate : today;
  const repeatAt = repeatFrom(nextDate, frequency, anchorDay);
  let count = 0;
  while (repeatAt(count) <= last && count <= MAX_DRAFTS) count += 1;
  return count;
};

export const dueNow = (schedule: Schedule, today: string): { least: number; most: number } => {
  if (!isDay(schedule.nextDate) || !isDay(today)) return { least: 0, most: 0 };
  const isMonthEnd = addDays(schedule.nextDate, 1).endsWith("-01");
  const most = countDue(schedule, today);
  return { least: isMonthEnd ? countDue(schedule, today, LAST_DAY) : most, most };
};

export const draftCount = (count: number): string =>
  count === 1 ? "1 draft" : `${count} drafts`;

export const draftsText = ({ least, most }: { least: number; most: number }): string =>
{
  if (most > MAX_DRAFTS) return `More than ${draftCount(MAX_DRAFTS)}`;
  return least === most ? draftCount(most) : `${least} or ${draftCount(most)}`;
};

export const withDrafts = (message: string, made: number): string =>
  made > 0 ? `${message} ${draftCount(made)} made.` : message;
