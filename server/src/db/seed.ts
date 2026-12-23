import { closeDatabase } from "@/db/client";
import { prepareDatabase } from "@/features/backups";
import { demoService } from "@/features/demo";
import { HttpError } from "@/utils/http-error";

const seed = async (): Promise<void> => {
	await prepareDatabase();
	try {
		demoService.fill();
		console.log("[demo] The sample data is ready.");
	} catch (err) {
		if (!(err instanceof HttpError)) throw err;
		console.error(`[demo] ${err.message} Set DATABASE_URL to a new file to try it.`);
		process.exitCode = 1;
	} finally {
		closeDatabase();
	}
};

await seed();
