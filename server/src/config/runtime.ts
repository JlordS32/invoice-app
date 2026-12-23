import { forUrl, isWildcard } from "@/utils/host";
import { env } from "./env";

export const runtime = { port: env.PORT };

export const ownOrigin = (): string => {
	const host = isWildcard(env.HOST) ? "127.0.0.1" : env.HOST;
	return `http://${forUrl(host)}:${runtime.port}`;
};

export const webOrigin = (): string => env.WEB_ORIGIN || ownOrigin();
