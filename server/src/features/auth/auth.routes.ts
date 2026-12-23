import type { SessionInfo } from "@shared/contract";
import { Router, type CookieOptions, type Request } from "express";
import { z } from "zod";
import { env } from "@/config/env";
import { validate } from "@/middlewares/validate";
import { errors } from "@/utils/errors";
import { loginAttempts } from "./auth.attempts";
import { isSignedIn, SESSION_COOKIE, sessionToken } from "./auth.middleware";
import { isPassword, SESSION_LIFETIME_MS, sessionStore } from "./auth.sessions";

const loginSchema = z.object({
	password: z.string("Type the password.").min(1, "Type the password.").max(1_000),
});

const cookieOptions = (req: Request): CookieOptions => ({
	httpOnly: true,
	sameSite: "strict",
	secure: req.secure,
	path: "/",
});

const sessionInfo = (signedIn: boolean): SessionInfo => ({
	required: Boolean(env.APP_PASSWORD),
	signedIn,
});

export const authRouter = Router();

authRouter.get("/session", (req, res) => {
	res.json(sessionInfo(res.locals.printing === true || isSignedIn(req)));
});

authRouter.post("/login", validate(loginSchema), (req, res) => {
	if (!env.APP_PASSWORD) {
		res.json(sessionInfo(true));
		return;
	}
	const address = req.ip ?? "";
	loginAttempts.check(address);
	if (!isPassword(req.body.password)) {
		loginAttempts.fail(address);
		throw errors.wrongPassword();
	}
	loginAttempts.clear(address);
	res.cookie(SESSION_COOKIE, sessionStore.start(), {
		...cookieOptions(req),
		maxAge: SESSION_LIFETIME_MS,
	});
	res.json(sessionInfo(true));
});

authRouter.post("/logout", (req, res) => {
	const token = sessionToken(req);
	if (token) sessionStore.end(token);
	res.clearCookie(SESSION_COOKIE, cookieOptions(req));
	res.status(204).end();
});
