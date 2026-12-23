export interface HttpErrorOptions {
	userMessage?: string;
	hint?: string;
	details?: Record<string, unknown>;
}

export class HttpError extends Error {
	constructor(
		readonly status: number,
		readonly code: string,
		message: string,
		readonly options: HttpErrorOptions = {},
	) {
		super(message);
	}
}
