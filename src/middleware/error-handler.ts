import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
	status: number;
	code: string;
	details?: unknown;

	constructor(
		status: number,
		code: string,
		message: string,
		details?: unknown,
	) {
		super(message);
		this.status = status;
		this.code = code;
		this.details = details;
	}
}

export const notFoundHandler: RequestHandler = (_req, res) => {
	res.status(404).json({
		error: { code: "not_found", message: "Route not found" },
	});
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
	if (err instanceof ZodError) {
		res.status(400).json({
			error: {
				code: "validation_error",
				message: "Invalid input",
				details: err.flatten(),
			},
		});
		return;
	}
	if (err instanceof HttpError) {
		res.status(err.status).json({
			error: {
				code: err.code,
				message: err.message,
				details: err.details,
			},
		});
		return;
	}
	console.error("[unhandled]", err);
	res.status(500).json({
		error: { code: "internal_error", message: "Something went wrong" },
	});
};
