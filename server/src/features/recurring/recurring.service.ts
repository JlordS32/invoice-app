import type { LineItemInput, RecurringDto } from "@shared/contract";
import { inTransaction } from "@/db/client";
import type { RecurringRow, StoredItem } from "@/db/schema";
import { clientsService } from "@/features/clients";
import { checkedTotals, invoicesService, itemRows } from "@/features/invoices";
import { today } from "@/features/settings";
import { addDays, dayOfMonth } from "@/utils/calendar";
import { clock } from "@/utils/clock";
import { errors } from "@/utils/errors";
import { newRecurringId } from "@/utils/id";
import { log } from "@/utils/log";
import { fromCents, lineCents, totalsOf } from "@/utils/money";
import { fieldError } from "@/utils/validation-error";
import { recurringRepository, type RecurringRecord } from "./recurring.repository";
import { dueDates } from "./recurring.schedule";
import type { RecurringChange, RecurringFields } from "./recurring.validation";

const MAX_DRAFTS_AT_ONCE = 400;
const DRAFT_MESSAGE = "Made by a repeat invoice";

const toStored = (items: LineItemInput[]): StoredItem[] =>
	itemRows(items).map(({ name, quantity, price }) => ({ name, quantity, price }));

const toInput = (items: StoredItem[]): LineItemInput[] =>
	items.map((item) => ({ ...item, price: fromCents(item.price) }));

const currentTotal = ({ items, discountPercent, taxRate }: RecurringRow): number =>
	totalsOf(
		items.map(({ quantity, price }) => lineCents(quantity, price)),
		discountPercent,
		taxRate,
	).total;

const toDto = ({ recurring: row, clientName }: RecurringRecord): RecurringDto => ({
	id: row.id,
	version: row.version,
	clientId: row.clientId,
	clientName,
	description: row.description,
	notes: row.notes,
	frequency: row.frequency,
	nextDate: row.nextDate,
	endDate: row.endDate,
	active: row.active,
	paymentTerms: row.paymentTerms,
	taxRate: row.taxRate,
	discountPercent: row.discountPercent,
	items: toInput(row.items),
	total: fromCents(currentTotal(row)),
	lastInvoiceId: row.lastInvoiceId,
});

const find = (id: string): RecurringRecord => {
	const record = recurringRepository.byId(id);
	if (!record) throw errors.recurringNotFound({ id });
	return record;
};

const totalOf = (items: LineItemInput[], discountPercent: number, taxRate: number) =>
	checkedTotals(itemRows(items), discountPercent, taxRate).total;

const checkEnd = (row: { active: boolean; nextDate: string; endDate: string | null }) => {
	if (row.active && row.endDate !== null && row.endDate < row.nextDate)
		throw fieldError("endDate", "The end date can't be before the next date.");
};

const makeDrafts = (row: RecurringRow): void => {
	const { dates, nextDate, isFinished } = dueDates(row, today());
	if (dates.length === 0) return;
	const missing = dates.filter((date) => !invoicesService.hasRepeat(row.id, date));
	if (missing.length > MAX_DRAFTS_AT_ONCE)
		throw errors.tooManyRepeats(missing.length, MAX_DRAFTS_AT_ONCE);
	const created = missing.map((createdAt) =>
		invoicesService.createDraft(
			{
				clientId: row.clientId,
				description: row.description,
				createdAt,
				paymentDue: addDays(createdAt, row.paymentTerms),
				paymentTerms: row.paymentTerms,
				taxRate: row.taxRate,
				discountPercent: row.discountPercent,
				notes: row.notes,
				items: toInput(row.items),
				recurringId: row.id,
				recurringDate: createdAt,
			},
			DRAFT_MESSAGE,
		),
	);
	recurringRepository.update(row.id, {
		nextDate,
		active: !isFinished,
		lastInvoiceId: created.at(-1) ?? row.lastInvoiceId,
	});
};

const makeDueDrafts = (id: string): void => {
	const { recurring: row } = find(id);
	if (row.active) makeDrafts(row);
};

export const recurringService = {
	list: (): RecurringDto[] => recurringRepository.list().map(toDto),

	create(fields: RecurringFields): RecurringDto {
		return inTransaction(() => {
			clientsService.row(fields.clientId);
			checkEnd(fields);
			const id = newRecurringId();
			recurringRepository.insert({
				...fields,
				id,
				anchorDay: dayOfMonth(fields.nextDate),
				items: toStored(fields.items),
				total: totalOf(fields.items, fields.discountPercent, fields.taxRate),
				createdAt: clock.now(),
			});
			makeDueDrafts(id);
			return toDto(find(id));
		});
	},

	update(id: string, { version, ...change }: RecurringChange): RecurringDto {
		return inTransaction(() => {
			const { recurring: row } = find(id);
			if (version !== row.version) throw errors.recurringChanged({ id, version: row.version });
			if (Object.keys(change).length === 0) return toDto(find(id));
			const next = { ...row, ...change, items: change.items ?? toInput(row.items) };
			if (change.clientId) clientsService.row(change.clientId);
			checkEnd(next);
			recurringRepository.update(id, {
				...change,
				items: toStored(next.items),
				anchorDay: next.nextDate === row.nextDate ? row.anchorDay : dayOfMonth(next.nextDate),
				total: totalOf(next.items, next.discountPercent, next.taxRate),
			});
			makeDueDrafts(id);
			return toDto(find(id));
		});
	},

	delete(id: string): void {
		inTransaction(() => {
			find(id);
			recurringRepository.delete(id);
		});
	},

	run(): void {
		for (const { id } of recurringRepository.active()) {
			try {
				inTransaction(() => makeDueDrafts(id));
			} catch (err) {
				log.error("recurring", err);
			}
		}
	},
};
