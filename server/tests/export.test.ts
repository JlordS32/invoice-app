import { beforeEach, describe, expect, it } from "vitest";
import { toCsv } from "@/features/export/csv";
import { configure, get, makeClient, makeInvoice, NOW, pay, setNow } from "./helpers";

beforeEach(() => {
	setNow(NOW);
	configure();
});

describe("csv", () => {
	it("quotes what needs quoting", () => {
		expect(toCsv([["a,b", 'say "hi"', "two\nlines", null, 1.5, -2]])).toBe(
			'\uFEFF"a,b","say ""hi""","two\nlines",,1.5,-2\r\n',
		);
	});

	it("disarms formulas but leaves numbers alone", () => {
		const cells = ["=1+1", "+61 400", "-cmd", "@SUM(A1)", "\t=1", " =1", "-5.5", "10"];
		expect(toCsv([cells]).slice(1).trim()).toBe(
			`"'=1+1","'+61 400","'-cmd","'@SUM(A1)","'\t=1","' =1",-5.5,10`,
		);
	});
});

describe("exports", () => {
	it("holds every invoice, client and payment", async () => {
		const client = await makeClient({ name: "=cmd|' /C calc'!A0", phone: "+61 400" });
		const { id } = await makeInvoice({ taxRate: 10 }, client.id);
		await pay(id, 60);
		const invoices = await get("/export/invoices.csv");
		expect(invoices.headers["content-type"]).toContain("text/csv");
		expect(invoices.headers["content-disposition"]).toBe('attachment; filename="invoices-2026-06-15.csv"');
		expect(invoices.text.charCodeAt(0)).toBe(0xfeff);
		const [head, row] = invoices.text.slice(1).split("\r\n");
		expect(head).toMatch(/^Number,Status,Client/);
		expect(row).toBe(`INV-0001,partial,"'=cmd|' /C calc'!A0",acme@example.com,Design work,2026-06-01,2026-06-30,,AUD,100,0,GST,10,10,110,60,50,no`);
		expect((await get("/export/clients.csv")).text).toContain(`"'+61 400"`);
		expect((await get("/export/payments.csv")).text).toContain(`2026-06-15,INV-0001,"'=cmd|' /C calc'!A0",60,AUD,bank,`);
	});
});
