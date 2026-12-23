import type { Request, RequestHandler } from "express";
import type { z } from "zod";
import { validationError, type InputSource } from "@/utils/validation-error";

export const parseInput = <S extends z.ZodType>(
	schema: S,
	req: Request,
	source: InputSource,
): z.output<S> => {
	const result = schema.safeParse(req[source]);
	if (!result.success) throw validationError(result.error, source);
	return result.data;
};

export const validate =
	(schema: z.ZodType): RequestHandler =>
	(req, _res, next) => {
		req.body = parseInput(schema, req, "body");
		next();
	};
