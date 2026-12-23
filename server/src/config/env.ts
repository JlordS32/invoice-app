import { existsSync } from "node:fs";
import { z } from "zod";
import { hostName, isLoopback } from "@/utils/host";
import { isBundle } from "./paths";

const ENV_FILE = ".env";
const DEFAULT_PORT = 8787;
export const DEFAULT_DATABASE_URL = "./data/invoice-app.db";
const DEV_WEB_ORIGIN = "http://localhost:5173";
const MIN_PASSWORD_LENGTH = 8;
const ADDRESS = /^(?:[^<>\r\n]*<([^<>\s@]+@[^<>\s@]+)>|([^<>\s@]+@[^<>\s@]+))$/;

export class ConfigError extends Error {}

const isUrl = (value: string, protocols: string[]) =>
	URL.canParse(value) && protocols.includes(new URL(value).protocol);

const envSchema = z
	.object({
		HOST: z.string().default("127.0.0.1"),
		PORT: z.coerce
			.number("PORT must be a number.")
			.int("PORT must be a whole number.")
			.min(0, "PORT must be 0 to 65535.")
			.max(65535, "PORT must be 0 to 65535.")
			.default(DEFAULT_PORT),
		DATABASE_URL: z.string().default(DEFAULT_DATABASE_URL),
		NODE_ENV: z
			.enum(
				["development", "production", "test"],
				"NODE_ENV must be development, production or test.",
			)
			.default(isBundle ? "production" : "development"),
		APP_PASSWORD: z
			.string()
			.min(
				MIN_PASSWORD_LENGTH,
				`APP_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters.`,
			)
			.optional(),
		ALLOWED_HOSTS: z
			.string()
			.default("")
			.transform((list) =>
				list
					.split(",")
					.map((host) => hostName(host.trim()))
					.filter(Boolean),
			),
		TRUST_PROXY: z.string().default("loopback"),
		SMTP_URL: z
			.string()
			.refine(
				(value) => isUrl(value, ["smtp:", "smtps:"]),
				"SMTP_URL must look like smtp://user:password@host:587 or smtps://user:password@host:465. Encode special characters in the user name and password.",
			)
			.optional(),
		MAIL_FROM: z
			.string()
			.regex(ADDRESS, "MAIL_FROM must be an address, or Name <address>.")
			.optional(),
		CHROME_PATH: z.string().optional(),
		WEB_ORIGIN: z
			.string()
			.refine(
				(value) => isUrl(value, ["http:", "https:"]),
				"WEB_ORIGIN must start with http:// or https://.",
			)
			.transform((value) => new URL(value).origin)
			.optional()
			.default(isBundle ? "" : DEV_WEB_ORIGIN),
	})
	.refine((v) => isLoopback(v.HOST) || v.APP_PASSWORD, {
		message:
			"HOST lets other computers reach Invoice App, so it needs a password. Set APP_PASSWORD, or set HOST back to 127.0.0.1.",
		path: ["APP_PASSWORD"],
	})
	.refine((v) => v.ALLOWED_HOSTS.every(isLoopback) || v.APP_PASSWORD, {
		message:
			"ALLOWED_HOSTS lets other computers reach Invoice App, so it needs a password. Set APP_PASSWORD, or empty ALLOWED_HOSTS.",
		path: ["APP_PASSWORD"],
	});

export type Env = z.infer<typeof envSchema>;

export const parseEnv = (raw: NodeJS.ProcessEnv): Env => {
	const filled = Object.fromEntries(
		Object.entries(raw).filter(([, value]) => value !== undefined && value !== ""),
	);
	const result = envSchema.safeParse(filled);
	if (!result.success)
		throw new ConfigError(result.error.issues.map((i) => i.message).join("\n"));
	return result.data;
};

const loadEnv = (): Env => {
	if (process.env.NODE_ENV === "test") return parseEnv(process.env);
	try {
		if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
		return parseEnv(process.env);
	} catch (err) {
		console.error(`[config] ${err instanceof Error ? err.message : "Invalid settings"}`);
		process.exit(1);
	}
};

export const env = loadEnv();

export const mailFromAddress = (): string | null => {
	const match = env.MAIL_FROM ? ADDRESS.exec(env.MAIL_FROM) : null;
	return match?.[1] ?? match?.[2] ?? null;
};
