import type { ApiErrorBody, ApiIssue } from "@shared/contract";
import { toast } from "sonner";

const GENERIC_MESSAGE = "Something went wrong.";
const BAD_GATEWAY = 502;

export class ApiError extends Error {
  code: string;
  userMessage: string;
  hint?: string;
  details: Record<string, unknown> | null;
  status: number;

  constructor(body: ApiErrorBody, status: number) {
    super(body.error.message);
    this.name = "ApiError";
    this.code = body.error.code;
    this.userMessage = body.error.userMessage ?? body.error.message;
    this.hint = body.error.hint;
    this.details = body.error.details;
    this.status = status;
  }

  fieldErrors(): Record<string, string> {
    if (this.code !== "validation_error" || !this.details) return {};
    const issues = (this.details.issues as ApiIssue[] | undefined) ?? [];
    return Object.fromEntries(
      issues.map((i) => [
        i.path,
        i.message,
      ]),
    );
  }
}

const isServerDown = (status: number) => status >= BAD_GATEWAY;

const unreadableError = (res: Response): ApiErrorBody => ({
  error: {
    code: "unknown",
    message: res.statusText || "Request failed",
    userMessage: isServerDown(res.status)
      ? "Invoice App can't reach its server."
      : GENERIC_MESSAGE,
    hint: "Check that it is still running, then try again.",
    details: null,
  },
});

export const parseApiError = async (res: Response): Promise<ApiError> => {
  const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
  return new ApiError(body?.error ? body : unreadableError(res), res.status);
};

export const describeError = (err: unknown): { message: string; hint?: string } =>
  err instanceof ApiError
    ? { message: err.userMessage, hint: err.hint }
    : { message: GENERIC_MESSAGE };

export const fieldErrorsOf = (err: unknown): Record<string, string> =>
  err instanceof ApiError ? err.fieldErrors() : {};

export const showApiError = (err: unknown): void => {
  const { message, hint } = describeError(err);
  toast.error(message, { description: hint });
};
