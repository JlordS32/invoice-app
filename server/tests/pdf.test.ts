import { readFileSync, writeFileSync } from "node:fs";
import { createServer, request as httpRequest, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import type { InvoiceDetail } from "@shared/contract";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { env } from "@/config/env";
import { pdfFileName, PRINT_HEADER, printAccess } from "@/features/pdf";
import { findBrowser } from "@/features/pdf/pdf.browser";
import { app, configure, expectError, get, makeInvoice, NOW, patch, post, setNow } from "./helpers";
import { temporaryFolder } from "./old-database";

beforeEach(() => {
	setNow(NOW);
	configure();
	vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => vi.restoreAllMocks());

const closeServer = (server: Server) => new Promise((resolve) => server.close(resolve));
const listen = (server: Server): Promise<number> =>
	new Promise((resolve) =>
		server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port)),
	);

describe("print access", () => {
	it("opens only what the print page needs, for one invoice", async () => {
		const invoice = await makeInvoice();
		const other = await makeInvoice();
		env.APP_PASSWORD = "correct horse";
		const token = printAccess.open({ ...invoice, description: "As printed" });
		const withToken = (path: string) => get(path).set(PRINT_HEADER, token);
		expect((await withToken(`/invoices/${invoice.id}`)).body.description).toBe("As printed");
		expect((await withToken("/auth/session")).body).toEqual({ required: true, signedIn: true });
		expect((await withToken("/settings")).status).toBe(200);
		expect((await withToken("/system")).status).toBe(200);
		for (const path of [`/invoices/${other.id}`, "/invoices", "/clients", "/backup", `/invoices/${invoice.id}/pdf`])
			expectError(await withToken(path), 401, "unauthorized");
		expectError(await patch("/settings", {}).set(PRINT_HEADER, token), 401, "unauthorized");
		expectError(await get("/settings").set(PRINT_HEADER, "made-up"), 401, "unauthorized");
		setNow(NOW + 121_000);
		expectError(await withToken("/settings"), 401, "unauthorized");
		setNow(NOW);
		printAccess.close(token);
		expectError(await withToken("/settings"), 401, "unauthorized");
	});
});

describe("pdf", () => {
	it("needs a browser", async () => {
		env.CHROME_PATH = "/nowhere/chrome";
		const { id } = await makeInvoice();
		expect((await get("/system")).body.pdf.available).toBe(false);
		expectError(await get(`/invoices/${id}/pdf`), 409, "pdf_unavailable");
		expectError(await get("/invoices/nope/pdf"), 404, "invoice_not_found");
	});

	it.skipIf(process.platform === "win32")("starts the browser with only what it needs and no debug port", async () => {
		const folder = temporaryFolder();
		const seen = join(folder, "environment.txt");
		env.CHROME_PATH = join(folder, "browser.sh");
		writeFileSync(env.CHROME_PATH, `#!/bin/sh\nenv > "${seen}"\necho "$@" >> "${seen}"\nexit 1\n`, { mode: 0o755 });
		vi.stubEnv("SMTP_URL", "smtp://user:hunter22@host");
		vi.stubEnv("APP_PASSWORD", "correct horse");
		vi.stubEnv("AWS_SECRET_ACCESS_KEY", "cloud-key");
		vi.stubEnv("LC_TIME", "en_AU.UTF-8");
		const { id } = await makeInvoice();
		vi.spyOn(process, "getuid").mockReturnValue(0);
		const asRoot = await get(`/invoices/${id}/pdf`);
		expectError(asRoot, 500, "pdf_failed");
		if (process.platform === "linux") expect(asRoot.body.error.hint).toMatch(/normal user/);
		vi.spyOn(process, "getuid").mockReturnValue(1000);
		expect((await get(`/invoices/${id}/pdf`)).body.error.hint).not.toMatch(/normal user/);
		vi.unstubAllEnvs();
		const environment = readFileSync(seen, "utf8");
		expect(environment).toContain("LC_TIME=en_AU.UTF-8");
		expect(environment).toContain("--remote-debugging-pipe");
		expect(environment).not.toContain("--remote-debugging-port");
		expect(environment).not.toMatch(/hunter22|correct horse|cloud-key|SMTP_URL|APP_PASSWORD/);
	});

	it("names the file after the number", () => {
		const name = (number: string | null) => pdfFileName({ id: "i_1", number } as InvoiceDetail);
		expect(name("INV-0001")).toBe("INV-0001.pdf");
		expect(name("2026/07 #3")).toBe("2026-07 -3.pdf");
		expect(name(null)).toBe("draft-i_1.pdf");
	});

	it.skipIf(!findBrowser())(
		"prints the page through the web server, with a password set",
		async () => {
			const { id } = await makeInvoice();
			const api = createServer(app);
			const apiPort = await listen(api);
			const seen: string[] = [];
			const web = createServer((req, res) => {
				seen.push(req.url ?? "");
				if (!req.url?.startsWith("/api")) {
					res.setHeader("Content-Type", "text/html");
					res.end(`<style>@page{size:200mm 100mm}</style><body><script>
						Promise.all(["/invoices/${id}","/settings","/auth/session","/system"].map(async (p) => {
							const r = await fetch("/api/v1" + p); if (!r.ok) throw new Error(p); return r.json();
						})).then(([i]) => { document.body.textContent = i.number; document.body.dataset.printReady = "true"; });
					</script></body>`);
					return;
				}
				req.pipe(
					httpRequest({ port: apiPort, host: "127.0.0.1", path: req.url, method: req.method, headers: req.headers }, (reply) => {
						res.writeHead(reply.statusCode ?? 500, reply.headers);
						reply.pipe(res);
					}),
				);
			});
			env.WEB_ORIGIN = `http://localhost:${await listen(web)}`;
			env.APP_PASSWORD = "correct horse";
			const login = await post("/auth/login", { password: "correct horse" });
			const cookie = login.headers["set-cookie"]?.[0] ?? "";
			const print = () => get(`/invoices/${id}/pdf`).set("Cookie", cookie);
			const both = await Promise.all([print(), print()]);
			for (const res of both) {
				expect(res.status).toBe(200);
				expect(res.headers["content-type"]).toBe("application/pdf");
				expect(res.headers["content-disposition"]).toContain("INV-0001.pdf");
				const text = (res.body as Buffer).toString("latin1");
				expect(text.slice(0, 5)).toBe("%PDF-");
				expect(text).toMatch(/MediaBox \[0 0 56[67][.\d]* 28[2-4][.\d]*\]/);
			}
			expect(seen).toContain(`/print/${id}`);
			await Promise.all([closeServer(web), closeServer(api)]);
		},
		60_000,
	);
});
