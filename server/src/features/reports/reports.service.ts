import type { AgingId, InvoiceStatus, MoneyCount, ReportSummary } from "@shared/contract";
import { inTransaction } from "@/db/client";
import { settingsService, today as businessToday } from "@/features/settings";
import { addDays, addMonths, firstOfMonth, firstOfQuarter } from "@/utils/calendar";
import { fromCents } from "@/utils/money";
import { quarterReports } from "./reports.quarters";
import { reportsRepository, type CentsCount } from "./reports.repository";

const AGING: AgingId[] = ["current", "1-30", "31-60", "61+"];
const STATUSES: InvoiceStatus[] = ["draft", "pending", "partial", "overdue", "paid", "void"];

const toMoney = (found?: CentsCount): MoneyCount => ({
	amount: fromCents(found?.cents ?? 0),
	count: found?.rows ?? 0,
});

const oneDecimal = (value: number) => Math.round(value * 10) / 10;

const collectedTotals = (today: string): ReportSummary["collected"] => {
	const month = firstOfMonth(today);
	const quarter = firstOfQuarter(today);
	const between = (from?: string, before?: string) =>
		fromCents(reportsRepository.collected(from, before));
	return {
		thisMonth: between(month),
		lastMonth: between(addMonths(month, -1), month),
		thisQuarter: between(quarter),
		lastQuarter: between(addMonths(quarter, -3), quarter),
		allTime: between(),
	};
};

const daysFrom = (from: string, to: string): string[] => {
	const days: string[] = [];
	for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
	return days;
};

const timeline = (from: string, today: string, months: number) => {
	const byDay = new Map(reportsRepository.collectedByDay(from).map((r) => [r.date, r.cents]));
	const byMonth = new Map(reportsRepository.invoicedByMonth(from).map((r) => [r.month, r]));
	const collectedIn = (month: string) =>
		[...byDay].reduce((sum, [day, cents]) => sum + (day.startsWith(month) ? cents : 0), 0);
	return {
		daily: daysFrom(from, today).map((date) => ({
			date,
			collected: fromCents(byDay.get(date) ?? 0),
		})),
		monthly: Array.from({ length: months }, (_, i) => {
			const month = addMonths(from, i).slice(0, 7);
			return {
				month,
				invoiced: fromCents(byMonth.get(month)?.invoiced ?? 0),
				collected: fromCents(collectedIn(month)),
				tax: fromCents(byMonth.get(month)?.tax ?? 0),
			};
		}),
	};
};

const paymentHabits = () => {
	const paid = reportsRepository.paidInvoices();
	if (!paid || paid.rows === 0 || paid.averageDays === null)
		return { averageDaysToPay: null, paidOnTimePercent: null };
	return {
		averageDaysToPay: oneDecimal(paid.averageDays),
		paidOnTimePercent: oneDecimal((paid.onTime / paid.rows) * 100),
	};
};

export const reportSummary = (months: number): ReportSummary =>
	inTransaction(() => {
		const today = businessToday();
		const from = addMonths(firstOfMonth(today), 1 - months);
		const statuses = new Map(reportsRepository.statuses(today).map((r) => [r.status, r]));
		const aging = new Map(reportsRepository.aging(today).map((r) => [r.id, r]));
		return {
			today,
			currency: settingsService.get().business.currency,
			outstanding: toMoney(reportsRepository.owing()),
			overdue: toMoney(reportsRepository.owing(today)),
			drafts: toMoney(statuses.get("draft")),
			collected: collectedTotals(today),
			...paymentHabits(),
			activeClients: reportsRepository.activeClients(from),
			...timeline(from, today, months),
			quarters: quarterReports(today),
			aging: AGING.map((id) => ({ id, ...toMoney(aging.get(id)) })),
			statuses: STATUSES.map((status) => ({ status, ...toMoney(statuses.get(status)) })),
			topClients: reportsRepository.topClients().map((client) => ({
				...client,
				invoiced: fromCents(client.invoiced),
				outstanding: fromCents(client.outstanding),
			})),
		};
	});
