import type { ErrorRequestHandler, RequestHandler } from "express";
import { errors } from "@/utils/errors";
import { HttpError } from "@/utils/http-error";
import { log } from "@/utils/log";

interface HttpLikeError {
	status: number;
	type?: string;
}

const internalError = new HttpError(500, "internal_error", "Something went wrong", {
	userMessage: "Something went wrong on our side.",
	hint: "Try again. Nothing was changed.",
});

const badRequest = (status: number, code: string, userMessage: string) =>
	new HttpError(status, code, userMessage, { userMessage });

const hasClientStatus = (err: unknown): err is HttpLikeError => {
	const status = (err as Partial<HttpLikeError> | null)?.status;
	return typeof status === "number" && status >= 400 && status < 500;
};

const toHttpError = (err: unknown): HttpError => {
	if (err instanceof HttpError) return err;
	if (err instanceof URIError)
		return badRequest(400, "bad_request", "That address can't be read.");
	if (!hasClientStatus(err)) {
		log.error("unhandled", err);
		return internalError;
	}
	if (err.status === 413) return errors.tooLarge();
	if (err.type === "entity.parse.failed")
		return badRequest(400, "invalid_json", "The request could not be read.");
	return badRequest(err.status, "bad_request", "The request could not be read.");
};

export const notFoundHandler: RequestHandler = (_req, _res, next) => next(errors.notFound());

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
	if (res.headersSent) {
		next(err);
		return;
	}
	const { status, code, message, options } = toHttpError(err);
	res.status(status).json({
		error: {
			code,
			message,
			userMessage: options.userMessage,
			hint: options.hint,
			details: options.details ?? null,
		},
	});
};
