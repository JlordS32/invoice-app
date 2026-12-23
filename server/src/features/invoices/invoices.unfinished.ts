import { inTransaction } from "@/db/client";
import { eventsService } from "@/features/events";
import { settingsService } from "@/features/settings";
import { subjectOf } from "./invoices.load";
import { invoicesRepository } from "./invoices.repository";

export const reportUnfinishedSends = (): void =>
	inTransaction(() => {
		for (const { number, invoiceId } of settingsService.unfinishedSends()) {
			settingsService.endSending(number);
			const record = invoicesRepository.byId(invoiceId);
			if (!record) continue;
			eventsService.record("email_failed", subjectOf(record), {
				message: `${number} may have been emailed before the app stopped. Check before you send again.`,
			});
		}
	});
