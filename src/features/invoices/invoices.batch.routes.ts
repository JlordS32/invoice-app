import { Router } from "express";
import { validate } from "@/middlewares/validate.js";
import { enforceBatchSize } from "@/middlewares/batch-guard.js";
import { batchIdsSchema } from "./invoices.validation.js";
import { invoicesService } from "./invoices.service.js";

export const invoicesBatchRouter = Router();

invoicesBatchRouter.post(
	"/invoices\\:batchArchive",
	enforceBatchSize,
	validate(batchIdsSchema),
	(req, res) => {
		res.json(invoicesService.batchSetArchived(req.body.ids, true));
	},
);

invoicesBatchRouter.post(
	"/invoices\\:batchUnarchive",
	enforceBatchSize,
	validate(batchIdsSchema),
	(req, res) => {
		res.json(invoicesService.batchSetArchived(req.body.ids, false));
	},
);

invoicesBatchRouter.post(
	"/invoices\\:batchDelete",
	enforceBatchSize,
	validate(batchIdsSchema),
	(req, res) => {
		res.json(invoicesService.batchDelete(req.body.ids));
	},
);
