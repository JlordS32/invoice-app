const MS_PER_DAY = 86_400_000;
const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;
const MONTH_PATTERN = /^(\d{4})-(\d{2})/;
const MONTHS_PER_QUARTER = 3;

export const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

const toDayNumber = (iso: string): number | null => {
  const match = DAY_PATTERN.exec(iso);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  const isRealDay = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return isRealDay ? date.getTime() / MS_PER_DAY : null;
};

const fromDayNumber = (dayNumber: number): string => {
  const date = new Date(dayNumber * MS_PER_DAY);
  return `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

export const isDay = (iso: string): boolean => iso.length === 10 && toDayNumber(iso) !== null;

export const addDays = (iso: string, n: number): string => {
  const day = toDayNumber(iso);
  return day === null || !Number.isFinite(n) ? iso : fromDayNumber(day + Math.trunc(n));
};

export const daysBetween = (a: string, b: string): number => {
  const from = toDayNumber(a);
  const to = toDayNumber(b);
  return from === null || to === null ? 0 : to - from;
};

export const monthLabel = (month: string, withYear = false): string => {
  const match = MONTH_PATTERN.exec(month);
  const name = match ? MONTH_NAMES[Number(match[2]) - 1] : undefined;
  if (!match || !name) return month;
  return withYear ? `${name} ${match[1]}` : name;
};

export const quarterOf = (iso: string): number =>
  Math.ceil(Number(iso.slice(5, 7)) / MONTHS_PER_QUARTER);

export const quarterDays = (year: number, quarter: number): { from: string; to: string } => {
  const lastMonth = quarter * MONTHS_PER_QUARTER;
  const nextStart =
    lastMonth === MONTH_NAMES.length ? `${year + 1}-01-01` : `${year}-${pad(lastMonth + 1)}-01`;
  return {
    from: `${year}-${pad(lastMonth - MONTHS_PER_QUARTER + 1)}-01`,
    to: addDays(nextStart, -1),
  };
};

export const dayInZone = (moment: number, timeZone: string): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(moment);

export const timeInZone = (moment: number, timeZone: string): string =>
  new Intl.DateTimeFormat("en-AU", { timeZone, hour: "numeric", minute: "2-digit" }).format(moment);
