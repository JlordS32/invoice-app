import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError, type ZodIssue } from "zod";

export type ErrorSource = "body" | "query" | "params";

export interface ValidationIssue {
	path: string;
	code: string;
	message: string;
	expected?: string;
	received?: string;
}

export interface ValidationDetails {
	source?: ErrorSource;
	issues: ValidationIssue[];
	fieldErrors: Record<string, string[] | undefined>;
	formErrors: string[];
}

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

export class ValidationHttpError extends HttpError {
	source: ErrorSource;
	constructor(err: ZodError, source: ErrorSource) {
		super(400, "validation_error", "Invalid input", {
			source,
			issues: err.issues.map(toIssue),
			...err.flatten(),
		} satisfies ValidationDetails);
		this.source = source;
	}
}

const toIssue = (i: ZodIssue): ValidationIssue => {
	const out: ValidationIssue = {
		path: i.path.length ? i.path.join(".") : "(root)",
		code: i.code,
		message: i.message,
	};
	if ("expected" in i && typeof i.expected === "string")
		out.expected = i.expected;
	if ("received" in i && typeof i.received === "string")
		out.received = i.received;
	return out;
};

export const notFoundHandler: RequestHandler = (req, res) => {
	res.status(404).json({
		error: {
			code: "not_found",
			message: `Route ${req.method} ${req.originalUrl} not found`,
		},
	});
};

const isBodyParseError = (err: unknown): err is Error & { type: string } =>
	!!err &&
	typeof err === "object" &&
	"type" in err &&
	(err as { type: unknown }).type === "entity.parse.failed";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
	if (err instanceof ZodError) {
		const out = new ValidationHttpError(err, "body");
		res.status(out.status).json({
			error: {
				code: out.code,
				message: out.message,
				details: out.details,
			},
		});
		return;
	}
	if (err instanceof HttpError) {
		res.status(err.status).json({
			error: {
				code: err.code,
				message: err.message,
				details: err.details ?? null,
			},
		});
		return;
	}
	if (isBodyParseError(err)) {
		res.status(400).json({
			error: {
				code: "invalid_json",
				message: "Request body is not valid JSON",
				details: { reason: err.message },
			},
		});
		return;
	}
	console.error("[unhandled]", err);
	res.status(500).json({
		error: {
			code: "internal_error",
			message: "Something went wrong",
			details: null,
		},
	});
};
