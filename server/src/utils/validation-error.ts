import type { ApiIssue } from "@shared/contract";
import type { z } from "zod";
import { labelForPath } from "./field-labels";
import { HttpError } from "./http-error";

export type InputSource = "body" | "query";

const MAX_ISSUES = 20;

const invalid = (issues: ApiIssue[], source: InputSource) =>
	new HttpError(400, "validation_error", "Invalid input", {
		userMessage: "Some fields need attention.",
		details: { source, issues },
	});

export const validationError = (error: z.ZodError, source: InputSource): HttpError =>
	invalid(
		error.issues.slice(0, MAX_ISSUES).map((issue) => {
			const path = issue.path.join(".") || "(root)";
			return {
				path,
				label: labelForPath(path),
				code: issue.code,
				message: issue.message,
			};
		}),
		source,
	);

export const fieldError = (path: string, message: string): HttpError =>
	invalid([{ path, label: labelForPath(path), code: "custom", message }], "body");
