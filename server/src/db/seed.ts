import { closeDatabase } from "@/db/client";
import { lockDatabase } from "@/db/lock";
import { prepareDatabase } from "@/features/backups";
import { demoService } from "@/features/demo";
import { HttpError } from "@/utils/http-error";

const seed = async (): Promise<void> => {
	try {
		lockDatabase();
		await prepareDatabase();
		demoService.fill();
		console.log("[demo] The sample data is ready.");
	} catch (err) {
		const reason = err instanceof Error ? err.message : String(err);
		const hint = err instanceof HttpError ? " Set DATABASE_URL to a new file to try it." : "";
		console.error(`[demo] ${reason}${hint}`);
		process.exitCode = 1;
	} finally {
		closeDatabase();
	}
};

await seed();
