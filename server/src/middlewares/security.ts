import type { Request, RequestHandler } from "express";
import { env } from "@/config/env";
import { errors } from "@/utils/errors";
import { hostName, isLoopback, isWildcard } from "@/utils/host";

const CONTENT_SECURITY_POLICY = [
	"default-src 'self'",
	"script-src 'self'",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data: blob:",
	"font-src 'self' data:",
	"connect-src 'self'",
	"object-src 'none'",
	"base-uri 'none'",
	"form-action 'self'",
	"frame-ancestors 'none'",
].join("; ");

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];
const OWN_SITES = ["same-origin", "none"];

export const securityHeaders: RequestHandler = (_req, res, next) => {
	res.set({
		"Content-Security-Policy": CONTENT_SECURITY_POLICY,
		"X-Content-Type-Options": "nosniff",
		"X-Frame-Options": "DENY",
		"Referrer-Policy": "no-referrer",
		"Cross-Origin-Opener-Policy": "same-origin",
		"Cross-Origin-Resource-Policy": "same-origin",
	});
	next();
};

export const noStore: RequestHandler = (_req, res, next) => {
	res.set("Cache-Control", "no-store");
	next();
};

const isAllowedHost = (host: string): boolean => {
	const name = hostName(host);
	const isOwnHost = !isWildcard(env.HOST) && name === hostName(env.HOST);
	return isOwnHost || ["localhost", "127.0.0.1", "::1"].includes(name) || env.ALLOWED_HOSTS.includes(name);
};

export const checkHost: RequestHandler = (req, _res, next) =>
	next(isAllowedHost(req.headers.host ?? "") ? undefined : errors.hostNotAllowed());

const PROXY_HEADERS = ["forwarded", "x-real-ip", "via"];

const isProxyHeader = (name: string) =>
	PROXY_HEADERS.includes(name) || name.startsWith("x-forwarded-");

export const isProxied = (req: Request): boolean => Object.keys(req.headers).some(isProxyHeader);

export const checkProxy: RequestHandler = (req, _res, next) => {
	const isOpenProxy = !env.APP_PASSWORD && isProxied(req);
	next(isOpenProxy ? errors.proxyNeedsPassword() : undefined);
};

const isOwnOrigin = (origin: string, host: string | undefined): boolean => {
	if (!URL.canParse(origin)) return false;
	const url = new URL(origin);
	if (url.host === host?.toLowerCase()) return true;
	return !isLoopback(url.hostname) && env.ALLOWED_HOSTS.includes(hostName(url.hostname));
};

export const checkSite: RequestHandler = (req, _res, next) => {
	const site = req.headers["sec-fetch-site"];
	const isForeign = typeof site === "string" && !OWN_SITES.includes(site);
	if (SAFE_METHODS.includes(req.method)) {
		next(isForeign ? errors.crossSite() : undefined);
		return;
	}
	const { origin, host } = req.headers;
	next(isForeign || (origin && !isOwnOrigin(origin, host)) ? errors.crossSite() : undefined);
};
