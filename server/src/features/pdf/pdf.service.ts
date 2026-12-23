import type { InvoiceDetail } from "@shared/contract";
import puppeteer, { type Browser } from "puppeteer-core";
import { webOrigin } from "@/config/runtime";
import { errors } from "@/utils/errors";
import { HttpError } from "@/utils/http-error";
import { log } from "@/utils/log";
import { oneAtATime } from "@/utils/queue";
import { PRINT_HEADER, printAccess } from "./pdf.access";
import { findBrowser } from "./pdf.browser";
import { browserEnvironment } from "./pdf.environment";

const TIMEOUT_MS = 30_000;
const READY = '[data-print-ready="true"]';
const FAILED = '[data-print-error="true"]';

const queued = oneAtATime();

const failure = (err: unknown, isStarted: boolean): HttpError => {
	if (err instanceof HttpError) return err;
	const isLinuxRoot = process.platform === "linux" && process.getuid?.() === 0;
	return !isStarted && isLinuxRoot ? errors.pdfAsRoot() : errors.pdfFailed();
};

const stopBrowser = async (browser: Browser): Promise<void> => {
	const kill = setTimeout(() => browser.process()?.kill("SIGKILL"), 5_000);
	await browser.close().catch(() => browser.process()?.kill("SIGKILL"));
	clearTimeout(kill);
};

const printPage = async (browser: Browser, invoice: InvoiceDetail, token: string) => {
	const page = await browser.newPage();
	page.setDefaultTimeout(TIMEOUT_MS);
	await page.setExtraHTTPHeaders({ [PRINT_HEADER]: token });
	const origin = webOrigin();
	await page
		.goto(`${origin}/print/${encodeURIComponent(invoice.id)}`, { waitUntil: "load" })
		.catch(() => {
			throw errors.pdfPageMissing({ origin });
		});
	const result = await page.waitForSelector(`${READY}, ${FAILED}`);
	if (await result?.evaluate((node) => node.hasAttribute("data-print-error")))
		throw new Error("The print page showed an error.");
	return Buffer.from(
		await page.pdf({ preferCSSPageSize: true, printBackground: true, timeout: TIMEOUT_MS }),
	);
};

const withDeadline = async <T>(work: Promise<T>): Promise<T> => {
	let timer: NodeJS.Timeout | undefined;
	const deadline = new Promise<never>((_resolve, reject) => {
		timer = setTimeout(() => reject(new Error("The PDF took too long.")), TIMEOUT_MS);
	});
	try {
		return await Promise.race([work, deadline]);
	} finally {
		clearTimeout(timer);
	}
};

const print = async (executablePath: string, invoice: InvoiceDetail): Promise<Buffer> => {
	const token = printAccess.open(invoice);
	let browser: Browser | undefined;
	try {
		browser = await puppeteer.launch({
			executablePath,
			headless: true,
			pipe: true,
			env: browserEnvironment(),
			timeout: TIMEOUT_MS,
			handleSIGINT: false,
			handleSIGTERM: false,
			handleSIGHUP: false,
		});
		return await withDeadline(printPage(browser, invoice, token));
	} catch (err) {
		log.error("pdf", err instanceof Error ? err.message : err);
		throw failure(err, browser !== undefined);
	} finally {
		printAccess.close(token);
		if (browser) await stopBrowser(browser);
	}
};

export const pdfFileName = ({ number, id }: InvoiceDetail): string => {
	const name = (number ?? `draft-${id}`).replace(/[^\p{L}\p{N}._ -]+/gu, "-");
	return `${name}.pdf`;
};

export const pdfService = {
	isAvailable: (): boolean => findBrowser() !== null,

	render: async (invoice: InvoiceDetail): Promise<Buffer> => {
		const browserPath = findBrowser();
		if (!browserPath) throw errors.pdfUnavailable();
		return queued(() => print(browserPath, invoice));
	},
};
