import { Router } from "express";
import { validate } from "@/middlewares/validate.js";
import { enforceBatchSize } from "@/middlewares/batch-guard.js";
import { batchIdsSchema } from "@/features/invoices/invoices.validation.js";
import { clientsService } from "./clients.service.js";

// Routes use literal colon (e.g. /clients:batchArchive). path-to-regexp
// interprets `:` as a param prefix, so we escape it with `\\:`.
export const clientsBatchRouter = Router();

clientsBatchRouter.post(
	"/clients\\:batchArchive",
	enforceBatchSize,
	validate(batchIdsSchema),
	(req, res) => {
		res.json(clientsService.batchSetArchived(req.body.ids, true));
	},
);

clientsBatchRouter.post(
	"/clients\\:batchUnarchive",
	enforceBatchSize,
	validate(batchIdsSchema),
	(req, res) => {
		res.json(clientsService.batchSetArchived(req.body.ids, false));
	},
);

clientsBatchRouter.post(
	"/clients\\:batchDelete",
	enforceBatchSize,
	validate(batchIdsSchema),
	(req, res) => {
		res.json(clientsService.batchDelete(req.body.ids));
	},
);
