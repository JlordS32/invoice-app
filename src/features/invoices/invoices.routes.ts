import { Router } from "express";
import { validate } from "@/middlewares/validate.js";
import {
	invoiceCreateSchema,
	invoiceListQuerySchema,
	invoiceUpdateSchema,
} from "./invoices.validation.js";
import { invoicesService } from "./invoices.service.js";

export const invoicesRouter = Router();

invoicesRouter.get(
	"/",
	validate(invoiceListQuerySchema, "query"),
	(req, res) => {
		res.json(invoicesService.list(req.query as never));
	},
);

invoicesRouter.get("/:id", (req, res) => {
	res.json(invoicesService.getOrThrow(String(req.params.id)));
});

invoicesRouter.post("/", validate(invoiceCreateSchema), (req, res) => {
	res.status(201).json(invoicesService.create(req.body));
});

invoicesRouter.patch("/:id", validate(invoiceUpdateSchema), (req, res) => {
	res.json(invoicesService.update(String(req.params.id), req.body));
});

invoicesRouter.post("/:id/mark-paid", (req, res) => {
	res.json(invoicesService.markPaid(String(req.params.id)));
});

invoicesRouter.delete("/:id", (req, res) => {
	invoicesService.delete(String(req.params.id));
	res.status(204).end();
});
