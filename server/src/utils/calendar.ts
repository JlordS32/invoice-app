export const DAY_MS = 86_400_000;

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

const toUtc = (day: string): Date => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date): string => date.toISOString().slice(0, 10);

export const machineZone = (): string =>
	Intl.DateTimeFormat().resolvedOptions().timeZone;

export const isZone = (zone: string): boolean => {
	try {
		new Intl.DateTimeFormat("en", { timeZone: zone });
		return /^[A-Za-z]/.test(zone);
	} catch {
		return false;
	}
};

export const isCalendarDay = (value: string): boolean => {
	if (!DAY.test(value) || value < "1900-01-01") return false;
	const date = toUtc(value);
	return !Number.isNaN(date.getTime()) && toDay(date) === value;
};

export const dayAt = (moment: number, zone: string): string => {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: zone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(moment);
	const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
	return `${pick("year")}-${pick("month")}-${pick("day")}`;
};

export const hourAt = (moment: number, zone: string): number =>
	Number(
		new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hourCycle: "h23" }).format(moment),
	);

export const addDays = (day: string, days: number): string =>
	toDay(new Date(toUtc(day).getTime() + days * DAY_MS));

export const daysBetween = (from: string, to: string): number =>
	Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / DAY_MS);

export const dayOfMonth = (day: string): number => Number(day.slice(8));

export const addMonths = (day: string, months: number, anchor = dayOfMonth(day)): string => {
	const [year, month] = day.split("-").map(Number) as [number, number];
	const first = new Date(Date.UTC(year, month - 1 + months, 1));
	const lastDay = new Date(
		Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
	).getUTCDate();
	first.setUTCDate(Math.min(anchor, lastDay));
	return toDay(first);
};

export const firstOfMonth = (day: string): string => `${day.slice(0, 7)}-01`;

export const firstOfQuarter = (day: string): string => {
	const month = Math.floor((Number(day.slice(5, 7)) - 1) / 3) * 3 + 1;
	return `${day.slice(0, 5)}${String(month).padStart(2, "0")}-01`;
};
