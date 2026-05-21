import type { RequestHandler } from "express";
import { HttpError } from "./error-handler.js";
import { BATCH_MAX } from "@/features/invoices/schemas.js";

export const enforceBatchSize: RequestHandler = (req, _res, next) => {
	const ids = (req.body as { ids?: unknown }).ids;
	if (Array.isArray(ids) && ids.length > BATCH_MAX) {
		next(
			new HttpError(
				400,
				"batch_too_large",
				`Batch exceeds maximum of ${BATCH_MAX} ids`,
				{
					reason: "batch_too_large",
					max: BATCH_MAX,
					received: ids.length,
				},
			),
		);
		return;
	}
	next();
};
