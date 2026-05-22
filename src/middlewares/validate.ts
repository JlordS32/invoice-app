import type { RequestHandler } from "express";
import type { ZodSchema } from "zod";
import { ValidationHttpError, type ErrorSource } from "./error-handler.js";

export const validate =
	(schema: ZodSchema, source: ErrorSource = "body"): RequestHandler =>
	(req, _res, next) => {
		const result = schema.safeParse(req[source]);
		if (!result.success) {
			next(new ValidationHttpError(result.error, source));
			return;
		}
		(req as unknown as Record<string, unknown>)[source] = result.data;
		next();
	};
