import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { buildApp } from "@/app";
import { env } from "@/config/env";
import { ownOrigin, runtime } from "@/config/runtime";
import { closeDatabase } from "@/db/client";
import { prepareDatabase } from "@/features/backups";
import { startJobs } from "@/jobs";
import { isLoopback } from "@/utils/host";
import { log } from "@/utils/log";

const SHUTDOWN_LIMIT_MS = 10_000;

const listen = (): Promise<Server> =>
	new Promise((resolve, reject) => {
		const server = buildApp().listen(env.PORT, env.HOST);
		server.once("listening", () => resolve(server));
		server.once("error", reject);
	});

const explain = (err: unknown): string => {
	if ((err as NodeJS.ErrnoException)?.code === "EADDRINUSE")
		return `Port ${env.PORT} is already in use. Close the other program, or set PORT in the .env file.`;
	return err instanceof Error ? err.message : String(err);
};

const start = async (): Promise<void> => {
	await prepareDatabase();
	const server = await listen();
	runtime.port = (server.address() as AddressInfo).port;
	const stopJobs = startJobs();
	log.info(`[server] Invoice App is on ${isLoopback(env.HOST) ? `http://localhost:${runtime.port}` : ownOrigin()}`);
	if (env.ALLOWED_HOSTS.length > 0 && !env.APP_PASSWORD)
		log.info("[server] ALLOWED_HOSTS is set without APP_PASSWORD, so anyone who can reach this address can open it.");

	const stop = () => {
		stopJobs();
		setTimeout(() => process.exit(1), SHUTDOWN_LIMIT_MS).unref();
		server.close(() => {
			closeDatabase();
			process.exit(0);
		});
		server.closeIdleConnections();
	};
	process.once("SIGINT", stop);
	process.once("SIGTERM", stop);
};

start().catch((err: unknown) => {
	console.error(`[server] ${explain(err)}`);
	process.exit(1);
});
