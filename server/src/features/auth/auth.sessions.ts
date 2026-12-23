import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { eq, lte } from "drizzle-orm";
import { env } from "@/config/env";
import { db } from "@/db/client";
import { sessions } from "@/db/schema";
import { DAY_MS } from "@/utils/calendar";
import { clock } from "@/utils/clock";
import { newToken } from "@/utils/id";

export const SESSION_LIFETIME_MS = 30 * DAY_MS;

const digest = (value: string) => createHash("sha256").update(value).digest();

export const isPassword = (attempt: string): boolean =>
	timingSafeEqual(digest(attempt), digest(env.APP_PASSWORD ?? ""));

const hashToken = (token: string) =>
	createHmac("sha256", env.APP_PASSWORD ?? "").update(token).digest("hex");

export const sessionStore = {
	start(): string {
		const token = newToken();
		const now = clock.now();
		db.delete(sessions).where(lte(sessions.expiresAt, now)).run();
		db.insert(sessions)
			.values({
				tokenHash: hashToken(token),
				createdAt: now,
				expiresAt: now + SESSION_LIFETIME_MS,
			})
			.run();
		return token;
	},

	isValid(token: string): boolean {
		const row = db
			.select()
			.from(sessions)
			.where(eq(sessions.tokenHash, hashToken(token)))
			.get();
		return row !== undefined && row.expiresAt > clock.now();
	},

	end(token: string): void {
		db.delete(sessions)
			.where(eq(sessions.tokenHash, hashToken(token)))
			.run();
	},
};
