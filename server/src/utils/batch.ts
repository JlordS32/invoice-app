import type { BatchFailReason, BatchResult } from "@shared/contract";
import type { RequestHandler } from "express";
import { z } from "zod";
import { validate } from "@/middlewares/validate";
import { errors } from "./errors";
import { HttpError } from "./http-error";
import { log } from "./log";
import { id } from "./validation";

const BATCH_MAX = 100;

const batchSchema = z.strictObject({
	ids: z
		.array(z.unknown(), "Pick at least one item.")
		.min(1, "Pick at least one item.")
		.pipe(z.array(id("Id"))),
});

const checkSize: RequestHandler = (req, _res, next) => {
	const ids: unknown = req.body?.ids;
	next(
		Array.isArray(ids) && ids.length > BATCH_MAX
			? errors.batchTooLarge(ids.length, BATCH_MAX)
			: undefined,
	);
};

const reasonOf = (err: unknown): BatchFailReason => {
	if (!(err instanceof HttpError)) {
		log.error("batch", err);
		return "internal";
	}
	if (err.status === 404) return "not_found";
	return err.status === 403 ? "forbidden" : "conflict";
};

const runBatch = (ids: string[], change: (id: string) => void): BatchResult => {
	const result: BatchResult = { updated: [], failed: [] };
	for (const itemId of new Set(ids)) {
		try {
			change(itemId);
			result.updated.push(itemId);
		} catch (err) {
			result.failed.push({ id: itemId, reason: reasonOf(err) });
		}
	}
	return result;
};

export const batchHandlers = (change: (id: string) => void): RequestHandler[] => [
	checkSize,
	validate(batchSchema),
	(req, res) => {
		res.json(runBatch(req.body.ids, change));
	},
];
