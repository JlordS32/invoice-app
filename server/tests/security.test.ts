import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { buildApp } from "@/app";
import { ConfigError, env, parseEnv } from "@/config/env";
import { API, app, expectError, get, patch, post, setNow } from "./helpers";
import { temporaryFolder } from "./old-database";

const login = (password: string) => post("/auth/login", { password });
const cookieOf = (res: { headers: Record<string, unknown> }) => (res.headers["set-cookie"] as string[] | undefined)?.[0] ?? "";

describe("start-up checks", () => {
	it("refuses an open address without a password", () => {
		expect(() => parseEnv({ HOST: "0.0.0.0" })).toThrow(ConfigError);
		expect(() => parseEnv({ HOST: "192.168.1.5" })).toThrow(/APP_PASSWORD/);
		expect(() => parseEnv({ HOST: "0.0.0.0", APP_PASSWORD: "short" })).toThrow(/at least 8/);
		expect(parseEnv({ HOST: "0.0.0.0", APP_PASSWORD: "long enough" }).HOST).toBe("0.0.0.0");
		expect(parseEnv({ HOST: "localhost" }).HOST).toBe("localhost");
		expect(parseEnv({}).HOST).toBe("127.0.0.1");
	});

	it("refuses another name without a password", () => {
		expect(() => parseEnv({ ALLOWED_HOSTS: "invoices.example.com" })).toThrow(/APP_PASSWORD/);
		expect(() => parseEnv({ ALLOWED_HOSTS: "localhost,192.168.1.20" })).toThrow(/APP_PASSWORD/);
		expect(parseEnv({ ALLOWED_HOSTS: "localhost:5173" }).ALLOWED_HOSTS).toEqual(["localhost"]);
		expect(parseEnv({ ALLOWED_HOSTS: "nas", APP_PASSWORD: "long enough" }).ALLOWED_HOSTS).toEqual(["nas"]);
	});

	it("never repeats a bad mail address or password in the message", () => {
		expect(() => parseEnv({ SMTP_URL: "user:hunter22@host" })).toThrow(/^(?!.*hunter22)/s);
		expect(() => parseEnv({ MAIL_FROM: "nobody" })).toThrow(/MAIL_FROM/);
		expect(parseEnv({ SMTP_URL: "", APP_PASSWORD: "long enough", ALLOWED_HOSTS: "App.example.com:443, nas" })).toMatchObject({ ALLOWED_HOSTS: ["app.example.com", "nas"] });
	});
});

describe("password", () => {
	it("is not asked for when none is set", async () => {
		expect((await get("/auth/session")).body).toEqual({ required: false, signedIn: true });
		expect((await get("/settings")).status).toBe(200);
	});

	it("guards everything except health and sign in", async () => {
		env.APP_PASSWORD = "correct horse";
		expect((await get("/health")).body).toEqual({ status: "ok" });
		expect((await get("/auth/session")).body).toEqual({ required: true, signedIn: false });
		for (const path of ["/settings", "/system", "/invoices", "/backup", "/export/clients.csv", "/nope"])
			expectError(await get(path), 401, "unauthorized");
		expectError(await post("/demo"), 401, "unauthorized");
	});

	it("signs in with a private cookie that ends after 30 days", async () => {
		env.APP_PASSWORD = "correct horse";
		setNow("2026-01-01T00:00:00Z");
		expectError(await login("wrong"), 401, "wrong_password");
		const res = await login("correct horse");
		expect(res.body).toEqual({ required: true, signedIn: true });
		const cookie = cookieOf(res);
		expect(cookie).toMatch(/HttpOnly/);
		expect(cookie).toMatch(/SameSite=Strict/);
		expect(cookie).toMatch(/Max-Age=2592000/);
		expect(cookie).not.toMatch(/Secure/);
		expect((await get("/settings").set("Cookie", cookie)).status).toBe(200);

		setNow("2026-01-31T00:00:01Z");
		expectError(await get("/settings").set("Cookie", cookie), 401, "unauthorized");
	});

	it("stores only a hash, and drops sessions when the password changes", async () => {
		env.APP_PASSWORD = "correct horse";
		const cookie = cookieOf(await login("correct horse"));
		const { sqlite } = await import("@/db/client");
		const token = cookie.split(";")[0]?.split("=")[1];
		expect(JSON.stringify(sqlite.prepare("select * from sessions").all())).not.toContain(token);
		env.APP_PASSWORD = "another horse";
		expectError(await get("/settings").set("Cookie", cookie), 401, "unauthorized");
	});

	it("signs out", async () => {
		env.APP_PASSWORD = "correct horse";
		const cookie = cookieOf(await login("correct horse"));
		expect((await post("/auth/logout").set("Cookie", cookie)).status).toBe(204);
		expectError(await get("/settings").set("Cookie", cookie), 401, "unauthorized");
	});

	it("marks the cookie Secure behind an https proxy", async () => {
		env.APP_PASSWORD = "correct horse";
		expect(cookieOf(await login("correct horse").set("X-Forwarded-Proto", "https"))).toMatch(/Secure/);
	});
});

describe("other websites", () => {
	it("answers only to its own names", async () => {
		for (const host of ["localhost:5173", "127.0.0.1:8787", "[::1]:8787", "LOCALHOST"])
			expect((await get("/health").set("Host", host)).status).toBe(200);
		for (const host of ["evil.example", "localhost.evil.example", "192.168.1.20:8787"])
			expectError(await get("/health").set("Host", host), 403, "host_not_allowed");
		expectError(await get("/health").set("Host", "evil.example").set("X-Forwarded-Host", "localhost"), 403, "host_not_allowed");
		env.ALLOWED_HOSTS = ["invoices.example.com"];
		expect((await get("/health").set("Host", "invoices.example.com")).status).toBe(200);
	});

	it("refuses changes that come from elsewhere", async () => {
		const save = () => patch("/settings", {});
		expectError(await save().set("Origin", "https://evil.example"), 403, "cross_site");
		expectError(await save().set("Origin", "null"), 403, "cross_site");
		expectError(await save().set("Host", "localhost:8787").set("Origin", "http://localhost:3000"), 403, "cross_site");
		expectError(await save().set("Sec-Fetch-Site", "cross-site"), 403, "cross_site");
		expectError(await save().set("Sec-Fetch-Site", "same-site"), 403, "cross_site");
		for (const path of ["/settings", "/backup", "/export/clients.csv"])
			for (const mode of ["cors", "navigate"])
				expectError(await get(path).set("Sec-Fetch-Site", "cross-site").set("Sec-Fetch-Mode", mode), 403, "cross_site");
		expect((await get("/export/clients.csv").set("Sec-Fetch-Site", "none").set("Sec-Fetch-Mode", "navigate")).status).toBe(200);
	});

	it("needs a password behind a proxy", async () => {
		for (const name of ["Forwarded", "X-Forwarded-For", "X-Forwarded-Proto", "X-Forwarded-Host", "X-Real-IP", "Via", "CF-Connecting-IP", "True-Client-IP", "X-Client-IP"]) {
			env.APP_PASSWORD = undefined;
			expectError(await get("/settings").set(name, "localhost"), 403, "proxy_needs_password");
			env.APP_PASSWORD = "correct horse";
			expect((await get("/health").set(name, "localhost")).status).toBe(200);
		}
	});

	it("allows the app itself, the Vite dev server and a named proxy", async () => {
		const save = () => patch("/settings", {});
		expect((await save()).status).toBe(200);
		const viaVite = save().set("Host", "localhost:5173").set("Origin", "http://localhost:5173");
		expect((await viaVite.set("Sec-Fetch-Site", "same-origin")).status).toBe(200);
		env.ALLOWED_HOSTS = ["invoices.example.com"];
		const viaProxy = save().set("Host", "127.0.0.1:8787").set("Origin", "https://invoices.example.com");
		expect((await viaProxy).status).toBe(200);
	});
});

describe("replies", () => {
	it("carry strict headers", async () => {
		const { headers } = await get("/health");
		expect(headers["x-powered-by"]).toBeUndefined();
		expect(headers["x-content-type-options"]).toBe("nosniff");
		expect(headers["cache-control"]).toBe("no-store");
		expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
		expect(headers["content-security-policy"]).toContain("script-src 'self';");
		expect(headers["access-control-allow-origin"]).toBeUndefined();
	});

	it("explain oversized and malformed input", async () => {
		const raw = (path: string, body: string) => request(app).patch(API + path).set("Content-Type", "application/json").send(body);
		expectError(await raw("/clients/x", JSON.stringify({ name: "a".repeat(101 * 1024) })), 413, "too_large");
		expectError(await raw("/settings", JSON.stringify({ a: "a".repeat(200 * 1024) })), 400, "validation_error");
		expectError(await raw("/settings", JSON.stringify({ a: "a".repeat(501 * 1024) })), 413, "too_large");
		expectError(await raw("/settings", "{oops"), 400, "invalid_json");
		expectError(await get("/invoices/%E0%A4%A"), 400, "bad_request");
		expectError(await get("/missing"), 404, "not_found");
	});

	it("list at most 20 problems, and check the length of a list first", async () => {
		const items = (n: number) => Array.from({ length: n }, () => ({}));
		const many = await post("/invoices", { items: items(50) });
		expect(many.body.error.details.issues).toHaveLength(20);
		const tooMany = await post("/invoices", { items: items(5_000) });
		const issues = tooMany.body.error.details.issues.filter((i: { path: string }) => i.path.startsWith("items"));
		expect(issues).toEqual([expect.objectContaining({ path: "items", code: "too_big", label: "Lines" })]);
	});
});

describe("web app", () => {
	it("is served with its pages and cached assets, before signing in", async () => {
		const folder = temporaryFolder();
		mkdirSync(join(folder, "assets"));
		writeFileSync(join(folder, "index.html"), "<title>Invoice App</title>");
		writeFileSync(join(folder, "assets", "index-abc123.js"), "1");
		env.APP_PASSWORD = "correct horse";
		const web = buildApp(folder);
		for (const path of ["/", "/invoices/i_1", "/print/i_1"]) {
			const res = await request(web).get(path);
			expect(res.text).toContain("Invoice App");
			expect(res.headers["cache-control"]).toBe("no-cache");
		}
		expect((await request(web).get("/assets/index-abc123.js")).headers["cache-control"]).toContain("immutable");
		expect((await request(web).get("/assets/gone.js")).status).toBe(404);
		expect((await request(web).get("/../package.json")).status).toBe(404);
		expectError(await request(web).get("/api/v1/nope"), 401, "unauthorized");
	});
});
