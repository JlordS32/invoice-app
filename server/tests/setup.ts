import { afterEach, beforeEach } from "vitest";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = ":memory:";
for (const name of ["APP_PASSWORD", "ALLOWED_HOSTS", "HOST", "SMTP_URL", "MAIL_FROM", "CHROME_PATH", "WEB_ORIGIN"])
	delete process.env[name];

const client = await import("@/db/client");
const { runMigrations } = await import("@/db/migrate");
const { clock } = await import("@/utils/clock");
const { env } = await import("@/config/env");

const realNow = clock.now;
const startEnv = { ...env };

beforeEach( () => {
	for (const key of Object.keys(env)) delete env[key as keyof typeof env];
	Object.assign(env, startEnv);
	client.openDatabase();
	runMigrations(client.sqlite);
});

afterEach(() => {
	clock.now = realNow;
	client.closeDatabase();
});
