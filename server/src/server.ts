import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { buildApp } from "@/app";
import { env } from "@/config/env";
import { ownOrigin, runtime } from "@/config/runtime";
import { closeDatabase } from "@/db/client";
import { lockDatabase } from "@/db/lock";
import { prepareDatabase } from "@/features/backups";
import { finishSending, isAnythingSending, reportUnfinishedSends } from "@/features/invoices";
import { startJobs } from "@/jobs";
import { isLoopback } from "@/utils/host";
import { log } from "@/utils/log";

const SHUTDOWN_LIMIT_MS = 10_000;
const SHUTDOWN_CHECK_MS = 500;

const notReady: RequestListener = (_req, res) => {
	res.writeHead(503, { "Retry-After": "1" }).end();
};

const claimPort = (): Promise<Server> =>
	new Promise((resolve, reject) => {
		const server = createServer(notReady);
		server.once("error", reject);
		server.listen(env.PORT, env.HOST, () => resolve(server));
	});

const answerWith = (server: Server, app: RequestListener): void => {
	server.off("request", notReady);
	server.on("request", app);
};

const explain = (err: unknown): string => {
	if ((err as NodeJS.ErrnoException)?.code === "EADDRINUSE")
		return `Port ${env.PORT} is already in use. Close the other program, or set PORT in the .env file.`;
	return err instanceof Error ? err.message : String(err);
};

const start = async (): Promise<void> => {
	lockDatabase();
	const server = await claimPort();
	runtime.port = (server.address() as AddressInfo).port;
	await prepareDatabase();
	reportUnfinishedSends();
	answerWith(server, buildApp());
	const stopJobs = startJobs();
	log.info(`[server] Invoice App is on ${isLoopback(env.HOST) ? `http://localhost:${runtime.port}` : ownOrigin()}`);

	const stop = async () => {
		stopJobs();
		if (isAnythingSending()) log.info("[server] Finishing an email before closing.");
		const closed = new Promise((resolve) => server.close(resolve));
		setInterval(() => server.closeIdleConnections(), SHUTDOWN_CHECK_MS).unref();
		await finishSending();
		setTimeout(() => process.exit(1), SHUTDOWN_LIMIT_MS).unref();
		await closed;
		closeDatabase();
		process.exit(0);
	};
	process.once("SIGINT", () => void stop());
	process.once("SIGTERM", () => void stop());
};

start().catch((err: unknown) => {
	console.error(`[server] ${explain(err)}`);
	process.exit(1);
});
