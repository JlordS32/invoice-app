import { toast } from "sonner";

export interface ValidationIssue {
  path: string;
  label?: string;
  code: string;
  message: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    userMessage?: string;
    hint?: string;
    details: Record<string, unknown> | null;
  };
}

const GENERIC_MESSAGE = "Something went wrong.";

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
    const issues = (this.details.issues as ValidationIssue[] | undefined) ?? [];
    return Object.fromEntries(
      issues.map((i) => [
        i.path,
        i.label ? `${i.label}: ${i.message}` : i.message,
      ]),
    );
  }
}

export const parseApiError = async (res: Response): Promise<ApiError> => {
  let body: ApiErrorBody;
  try {
    body = (await res.json()) as ApiErrorBody;
  } catch {
    body = {
      error: {
        code: "unknown",
        message: res.statusText || "Request failed",
        details: null,
      },
    };
  }
  if (!body.error) {
    body = {
      error: {
        code: "unknown",
        message: res.statusText || "Request failed",
        details: null,
      },
    };
  }
  return new ApiError(body, res.status);
};

export const showApiError = (err: unknown): void => {
  if (err instanceof ApiError) {
    toast.error(err.userMessage, { description: err.hint });
    return;
  }
  toast.error(GENERIC_MESSAGE);
};
