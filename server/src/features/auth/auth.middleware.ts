import type { Request, RequestHandler } from "express";
import { env } from "@/config/env";
import { PRINT_HEADER, printAccess } from "@/features/pdf";
import { errors } from "@/utils/errors";
import { sessionStore } from "./auth.sessions";

export const SESSION_COOKIE = "invoice_app_session";

export const sessionToken = (req: Request): string | null => {
	const pairs = (req.headers.cookie ?? "").split(";").map((pair) => pair.trim());
	const own = pairs.find((pair) => pair.startsWith(`${SESSION_COOKIE}=`));
	return own?.slice(SESSION_COOKIE.length + 1) || null;
};

export const isSignedIn = (req: Request): boolean => {
	if (!env.APP_PASSWORD) return true;
	const token = sessionToken(req);
	return token !== null && sessionStore.isValid(token);
};

const isOpen = (path: string) => path === "/health" || path.startsWith("/auth/");

export const requireAccess: RequestHandler = (req, res, next) => {
	const printToken = req.headers[PRINT_HEADER];
	if (typeof printToken === "string") {
		const invoice = printAccess.invoiceFor(printToken, req.method, req.path);
		res.locals.printing = invoice !== null;
		if (invoice && req.path.startsWith("/invoices/")) res.locals.printedInvoice = invoice;
		next(invoice ? undefined : errors.unauthorized());
		return;
	}
	next(isOpen(req.path) || isSignedIn(req) ? undefined : errors.unauthorized());
};
