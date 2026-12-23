import { Router, type RequestHandler, type Response } from "express";
import { parseInput, validate } from "@/middlewares/validate";
import { batchHandlers } from "@/utils/batch";
import { renderPdf, remindClient, sendInvoice } from "./invoices.delivery";
import { issueInvoice, markSent, voidInvoice } from "./invoices.lifecycle";
import { invoicesService } from "./invoices.service";
import {
	emailInputSchema,
	invoiceInputSchema,
	invoiceListSchema,
	invoicePatchSchema,
	versionInputSchema,
} from "./invoices.validation";

export const invoicesRouter = Router();

const reply =
	(work: (id: string, body: never, res: Response) => Promise<void>): RequestHandler =>
	(req, res, next) => {
		work(String(req.params.id), req.body as never, res).catch(next);
	};

invoicesRouter.get("/invoices", (req, res) => {
	res.json(invoicesService.list(parseInput(invoiceListSchema, req, "query")));
});

invoicesRouter.post("/invoices", validate(invoiceInputSchema), (req, res) => {
	res.status(201).json(invoicesService.create(req.body));
});

invoicesRouter.get("/invoices/:id", (req, res) => {
	res.json(res.locals.printedInvoice ?? invoicesService.get(req.params.id));
});

invoicesRouter.patch("/invoices/:id", validate(invoicePatchSchema), (req, res) => {
	res.json(invoicesService.update(String(req.params.id), req.body));
});

invoicesRouter.delete("/invoices/:id", (req, res) => {
	invoicesService.delete(req.params.id);
	res.status(204).end();
});

invoicesRouter.post("/invoices/:id/issue", validate(versionInputSchema), (req, res) => {
	res.json(issueInvoice(String(req.params.id), req.body.version));
});

invoicesRouter.post("/invoices/:id/mark-sent", validate(versionInputSchema), (req, res) => {
	res.json(markSent(String(req.params.id), req.body.version));
});

invoicesRouter.post("/invoices/:id/void", validate(versionInputSchema), (req, res) => {
	res.json(voidInvoice(String(req.params.id), req.body.version));
});

invoicesRouter.post("/invoices/:id/duplicate", (req, res) => {
	res.status(201).json(invoicesService.duplicate(req.params.id));
});

invoicesRouter.post(
	"/invoices/:id/send",
	validate(emailInputSchema),
	reply(async (id, body, res) => {
		res.json(await sendInvoice(id, body));
	}),
);

invoicesRouter.post(
	"/invoices/:id/remind",
	validate(emailInputSchema),
	reply(async (id, body, res) => {
		res.json(await remindClient(id, body));
	}),
);

invoicesRouter.get(
	"/invoices/:id/pdf",
	reply(async (id, _body, res) => {
		const { filename, content, contentType } = await renderPdf(invoicesService.get(id));
		res.attachment(filename).type(contentType).send(content);
	}),
);

invoicesRouter.post(
	"/invoices\\:batchArchive",
	...batchHandlers((id) => invoicesService.setArchived(id, true)),
);
invoicesRouter.post(
	"/invoices\\:batchUnarchive",
	...batchHandlers((id) => invoicesService.setArchived(id, false)),
);
invoicesRouter.post(
	"/invoices\\:batchDelete",
	...batchHandlers((id) => invoicesService.delete(id)),
);
