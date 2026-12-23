import type { EmailSettings } from "@shared/contract";
import { emailService, mayHaveArrived } from "@/features/email";
import { isStopping, remindClient } from "@/features/invoices";
import { pdfService } from "@/features/pdf";
import { currentHour, dayOf, settingsService, today } from "@/features/settings";
import { daysBetween } from "@/utils/calendar";
import { HttpError } from "@/utils/http-error";
import { log } from "@/utils/log";
import { remindersRepository, type ReminderCandidate } from "./reminders.repository";

const FIRST_HOUR = 8;
const LAST_HOUR = 20;
const failedOn = new Map<string, string>();
let running = false;

const waitingSince = ({
	paymentDue,
	sentOn,
	emailedAt,
}: Pick<ReminderCandidate, "paymentDue" | "sentOn" | "emailedAt">): string =>
	[paymentDue, sentOn ?? "", emailedAt === null ? "" : dayOf(emailedAt)].sort().at(-1) ?? paymentDue;

export const dueStage = (
	invoice: Pick<ReminderCandidate, "paymentDue" | "sentOn" | "emailedAt" | "reminderStage">,
	reminderDays: number[],
	day: string,
): number | null => {
	const late = daysBetween(waitingSince(invoice), day);
	const stage = Math.max(0, ...reminderDays.filter((days) => days <= late));
	return stage > (invoice.reminderStage ?? 0) ? stage : null;
};

const wasRemindedToday = ({ lastReminderAt }: ReminderCandidate, day: string) =>
	lastReminderAt !== null && dayOf(lastReminderAt) === day;

const remind = async (
	invoice: ReminderCandidate & { email: string },
	stage: number,
	settings: EmailSettings,
	day: string,
): Promise<void> => {
	if (!remindersRepository.claim(invoice.id, stage)) return;
	try {
		await remindClient(invoice.id, {
			to: [invoice.email],
			subject: settings.reminderSubject,
			body: settings.reminderBody,
			attachPdf: settings.attachPdf && pdfService.isAvailable(),
			version: invoice.version,
		});
	} catch (err) {
		if (!mayHaveArrived(err)) remindersRepository.release(invoice.id, stage, invoice.reminderStage);
		failedOn.set(invoice.id, day);
		log.error("reminders", err instanceof HttpError ? `${invoice.id} ${err.code}` : err);
	}
};

const isDaytime = () => {
	const hour = currentHour();
	return hour >= FIRST_HOUR && hour < LAST_HOUR;
};

const canRun = (settings: EmailSettings) =>
	settings.autoReminders && !isStopping() && !settingsService.isDemo() && emailService.isConfigured();

export const remindersService = {
	async run(): Promise<void> {
		if (running || !isDaytime()) return;
		running = true;
		try {
			const day = today();
			for (const { id } of remindersRepository.overdue(day)) {
				const [invoice] = remindersRepository.overdue(day, id);
				if (!invoice) continue;
				const { email: settings } = settingsService.get();
				if (!canRun(settings)) return;
				const { email } = invoice;
				if (!email || wasRemindedToday(invoice, day) || failedOn.get(invoice.id) === day)
					continue;
				const stage = dueStage(invoice, settings.reminderDays, day);
				if (stage !== null) await remind({ ...invoice, email }, stage, settings, day);
			}
		} finally {
			running = false;
		}
	},
};
