import { backupsService } from "@/features/backups";
import { recurringService } from "@/features/recurring";
import { remindersService } from "@/features/reminders";
import { log } from "@/utils/log";

const HOUR_MS = 3_600_000;

const attempt = async (name: string, job: () => void | Promise<void>): Promise<void> => {
	try {
		await job();
	} catch (err) {
		log.error(name, err);
	}
};

const runJobs = async (): Promise<void> => {
	await attempt("backup", () => backupsService.runDaily());
	await attempt("recurring", () => recurringService.run());
	await attempt("reminders", () => remindersService.run());
};

export const startJobs = (): (() => void) => {
	void runJobs();
	const timer = setInterval(() => void runJobs(), HOUR_MS);
	return () => clearInterval(timer);
};
