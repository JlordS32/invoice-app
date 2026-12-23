import { beforeEach, describe, expect, it } from "vitest";
import { toCsv } from "@/features/export/csv";
import { configure, expectError, get, makeClient, makeInvoice, NOW, patch, pay, post, setNow } from "./helpers";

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
		const cells = ["=1+1", "+61 400", "+1 (555) 010-0199", "+61;400", "+1+cmd", "-cmd", "@SUM(A1)", "\t=1", " =1", "-5.5", "10"];
		expect(toCsv([cells]).slice(1).trim()).toBe(
			`"'=1+1",+61 400,+1 (555) 010-0199,"'+61;400","'+1+cmd","'-cmd","'@SUM(A1)","'\t=1","' =1",-5.5,10`,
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
		expect(head).toMatch(/^Number,Status,Issued,Void,Client/);
		expect(row).toBe(`INV-0001,partial,yes,no,"'=cmd|' /C calc'!A0",acme@example.com,Design work,2026-06-01,2026-06-30,,AUD,100,0,GST,10,10,110,60,50,no`);
		expect((await get("/export/clients.csv")).text).toContain(`,+61 400,`);
		expect((await get("/export/payments.csv")).text).toContain(`2026-06-15,INV-0001,"'=cmd|' /C calc'!A0",60,5.45,AUD,bank,`);
	});

	it("takes the filters of the lists", async () => {
		const acme = await makeClient();
		const old = await makeClient({ name: "Old; Co", email: "old@example.com" });
		await makeInvoice({ description: "Draft", markSent: false, createdAt: "2026-05-01" }, acme.id);
		const voided = await makeInvoice({ description: "Voided", createdAt: "2026-05-02" }, acme.id);
		await post(`/invoices/${voided.id}/void`);
		const paid = await makeInvoice({ description: "Paid" }, old.id);
		await pay(paid.id, 40, "2026-06-02");
		await pay(paid.id, 60, "2026-06-09");
		await patch(`/clients/${old.id}`, { archived: true });
		const rows = async (path: string) => (await get(`/export/${path}`)).text.trim().split("\r\n").slice(1);
		expect(await rows("invoices.csv?limit=1")).toEqual([
			expect.stringMatching(/^,draft,no,no,/),
			expect.stringMatching(/^INV-0001,void,yes,yes,/),
			expect.stringMatching(/^INV-0002,paid,yes,no,"Old; Co",/),
		]);
		expect(await rows("invoices.csv?status=paid")).toHaveLength(1);
		expect(await rows("invoices.csv?q=draft")).toHaveLength(1);
		expect(await rows(`invoices.csv?clientId=${acme.id}&to=2026-05-01`)).toHaveLength(1);
		expect((await rows("invoices.csv?sort=newest"))[0]).toMatch(/^INV-0002/);
		expect(await rows("clients.csv?archived=true")).toEqual([expect.stringMatching(/^"Old; Co"/)]);
		expect(await rows("clients.csv?q=acme")).toHaveLength(1);
		expect(await rows("payments.csv?from=2026-06-03&to=2026-06-09")).toEqual([expect.stringMatching(/^2026-06-09/)]);
		expectError(await get("/export/payments.csv?from=nope"), 400, "validation_error");
	});
});
