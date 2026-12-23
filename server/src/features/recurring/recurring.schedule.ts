import type { Frequency } from "@shared/contract";
import type { RecurringRow } from "@/db/schema";
import { addDays, addMonths } from "@/utils/calendar";

export const MAX_CATCH_UP = 12;

const DAYS: Partial<Record<Frequency, number>> = { weekly: 7, fortnightly: 14 };
const MONTHS: Partial<Record<Frequency, number>> = { monthly: 1, quarterly: 3, yearly: 12 };

export const dateAfter = (date: string, frequency: Frequency, anchorDay: number): string => {
	const days = DAYS[frequency];
	return days ? addDays(date, days) : addMonths(date, MONTHS[frequency] ?? 1, anchorDay);
};

export interface DueDates {
	dates: string[];
	nextDate: string;
	isFinished: boolean;
}

export const dueDates = (
	row: Pick<RecurringRow, "nextDate" | "endDate" | "frequency" | "anchorDay">,
	today: string,
): DueDates => {
	const isWithin = (date: string) => row.endDate === null || date <= row.endDate;
	const dates: string[] = [];
	let nextDate = row.nextDate;
	while (nextDate <= today && isWithin(nextDate)) {
		dates.push(nextDate);
		nextDate = dateAfter(nextDate, row.frequency, row.anchorDay);
	}
	return { dates: dates.slice(-MAX_CATCH_UP), nextDate, isFinished: !isWithin(nextDate) };
};
