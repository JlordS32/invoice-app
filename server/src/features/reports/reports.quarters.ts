import type { QuarterReport } from "@shared/contract";
import { taxedPayments } from "@/features/payments";
import { addDays, addMonths, firstOfQuarter } from "@/utils/calendar";
import { fromCents } from "@/utils/money";
import { reportsRepository } from "./reports.repository";

const QUARTERS = 8;
const MONTHS_IN_QUARTER = 3;

const recentQuarters = (today: string): { from: string; to: string }[] =>
	Array.from({ length: QUARTERS }, (_, i) => {
		const from = addMonths(firstOfQuarter(today), -i * MONTHS_IN_QUARTER);
		return { from, to: addDays(addMonths(from, MONTHS_IN_QUARTER), -1) };
	});

export const quarterReports = (today: string): QuarterReport[] => {
	const quarters = recentQuarters(today);
	const payments = taxedPayments({ from: quarters.at(-1)?.from });
	return quarters.map(({ from, to }) => {
		const issued = reportsRepository.invoicedBetween(from, to);
		const received = payments.filter(({ date }) => date >= from && date <= to);
		return {
			from,
			to,
			invoiced: fromCents(issued?.invoiced ?? 0),
			invoicedTax: fromCents(issued?.tax ?? 0),
			collected: fromCents(received.reduce((sum, { amount }) => sum + amount, 0)),
			collectedTax: fromCents(received.reduce((sum, { tax }) => sum + tax, 0)),
		};
	});
};
