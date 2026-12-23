import { and, asc, eq, gt, isNotNull, isNull, lt, or } from "drizzle-orm";
import { db } from "@/db/client";
import { clients, invoices } from "@/db/schema";

export interface ReminderCandidate {
	id: string;
	version: number;
	paymentDue: string;
	sentOn: string | null;
	emailedAt: number | null;
	reminderStage: number | null;
	lastReminderAt: number | null;
	email: string | null;
}

export const remindersRepository = {
	overdue: (today: string, id?: string): ReminderCandidate[] =>
		db
			.select({
				id: invoices.id,
				version: invoices.version,
				paymentDue: invoices.paymentDue,
				sentOn: invoices.sentOn,
				emailedAt: invoices.emailedAt,
				reminderStage: invoices.reminderStage,
				lastReminderAt: invoices.lastReminderAt,
				email: clients.email,
			})
			.from(invoices)
			.innerJoin(clients, eq(invoices.clientId, clients.id))
			.where(
				and(
					id ? eq(invoices.id, id) : undefined,
					eq(invoices.status, "pending"),
					isNotNull(invoices.sentAt),
					eq(invoices.archived, false),
					lt(invoices.paymentDue, today),
					gt(invoices.total, invoices.amountPaid),
				),
			)
			.orderBy(asc(invoices.paymentDue))
			.all(),

	claim(id: string, stage: number): boolean {
		const result = db
			.update(invoices)
			.set({ reminderStage: stage })
			.where(
				and(
					eq(invoices.id, id),
					or(isNull(invoices.reminderStage), lt(invoices.reminderStage, stage)),
				),
			)
			.run();
		return result.changes === 1;
	},

	release(id: string, claimed: number, previous: number | null): void {
		db.update(invoices)
			.set({ reminderStage: previous })
			.where(and(eq(invoices.id, id), eq(invoices.reminderStage, claimed)))
			.run();
	},
};
