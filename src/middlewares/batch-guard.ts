import type { RequestHandler } from "express";
import { errors } from "@/utils/errors.js";
import { BATCH_MAX } from "@/features/invoices/invoices.validation.js";

export const enforceBatchSize: RequestHandler = (req, _res, next) => {
	const ids = (req.body as { ids?: unknown }).ids;
	if (Array.isArray(ids) && ids.length > BATCH_MAX) {
		next(errors.batchTooLarge(ids.length, BATCH_MAX));
		return;
	}
	next();
};
