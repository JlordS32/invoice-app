import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError, type ZodIssue } from "zod";
import { labelForPath } from "@/utils/field-labels.js";

export type ErrorSource = "body" | "query" | "params";

export interface ValidationIssue {
	path: string;
	label?: string;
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

export interface HttpErrorOptions {
	userMessage?: string;
	hint?: string;
	details?: unknown;
}

export class HttpError extends Error {
	status: number;
	code: string;
	userMessage?: string;
	hint?: string;
	details?: unknown;

	constructor(
		status: number,
		code: string,
		message: string,
		detailsOrOpts?: unknown,
	) {
		super(message);
		this.status = status;
		this.code = code;
		if (isOptions(detailsOrOpts)) {
			this.userMessage = detailsOrOpts.userMessage;
			this.hint = detailsOrOpts.hint;
			this.details = detailsOrOpts.details;
		} else {
			this.details = detailsOrOpts;
		}
	}
}

const isOptions = (v: unknown): v is HttpErrorOptions =>
	!!v &&
	typeof v === "object" &&
	!Array.isArray(v) &&
	("userMessage" in v || "hint" in v || "details" in v);

export class ValidationHttpError extends HttpError {
	source: ErrorSource;
	constructor(err: ZodError, source: ErrorSource) {
		super(400, "validation_error", "Invalid input", {
			userMessage: "Some fields need attention.",
			details: {
				source,
				issues: err.issues.map(toIssue),
				...err.flatten(),
			} satisfies ValidationDetails,
		});
		this.source = source;
	}
}

const toIssue = (i: ZodIssue): ValidationIssue => {
	const path = i.path.length ? i.path.join(".") : "(root)";
	const out: ValidationIssue = {
		path,
		code: i.code,
		message: i.message,
	};
	const label = labelForPath(path);
	if (label) out.label = label;
	if ("expected" in i && typeof i.expected === "string")
		out.expected = i.expected;
	if ("received" in i && typeof i.received === "string")
		out.received = i.received;
	return out;
};

const writeError = (
	res: Parameters<ErrorRequestHandler>[2],
	err: HttpError,
) => {
	res.status(err.status).json({
		error: {
			code: err.code,
			message: err.message,
			...(err.userMessage ? { userMessage: err.userMessage } : {}),
			...(err.hint ? { hint: err.hint } : {}),
			details: err.details ?? null,
		},
	});
};

export const notFoundHandler: RequestHandler = (req, res) => {
	res.status(404).json({
		error: {
			code: "not_found",
			message: `Route ${req.method} ${req.path} not found`,
			userMessage: "That endpoint doesn't exist.",
			details: null,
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
		writeError(res, new ValidationHttpError(err, "body"));
		return;
	}
	if (err instanceof HttpError) {
		writeError(res, err);
		return;
	}
	if (isBodyParseError(err)) {
		writeError(
			res,
			new HttpError(
				400,
				"invalid_json",
				"Request body is not valid JSON",
				{
					userMessage:
						"Request body was malformed and could not be read.",
					details: { reason: err.message },
				},
			),
		);
		return;
	}
	console.error("[unhandled]", err);
	writeError(
		res,
		new HttpError(500, "internal_error", "Something went wrong", {
			userMessage: "Something went wrong on our end. Please try again.",
		}),
	);
};
