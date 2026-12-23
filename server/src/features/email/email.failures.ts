import { errors } from "@/utils/errors";
import type { HttpError } from "@/utils/http-error";
import { log } from "@/utils/log";

const LOGIN_REASON = "The mail server did not accept the user name or password in SMTP_URL.";
const TLS_REASON = "The secure connection to the mail server failed. Check the port in SMTP_URL.";
const CONNECTION_REASON = "The mail server could not be reached. Check SMTP_URL and the internet connection.";
export const REFUSED_REASON = "The mail server did not accept the address.";
const LOST_REASON = "The connection to the mail server was lost, so the email may still have arrived. Check before you send it again.";
const UNKNOWN_REASON = "The mail server gave an error.";
const REASONS: Record<string, string> = {
	EAUTH: LOGIN_REASON,
	ENOAUTH: LOGIN_REASON,
	EENVELOPE: REFUSED_REASON,
	EMESSAGE: "The mail server did not accept the message.",
	ETLS: TLS_REASON,
	EREQUIRETLS: TLS_REASON,
	ESOCKET: CONNECTION_REASON,
	ECONNECTION: CONNECTION_REASON,
	ETIMEDOUT: CONNECTION_REASON,
	EDNS: CONNECTION_REASON,
	ECONNREFUSED: CONNECTION_REASON,
};
const BEFORE_THE_MESSAGE = ["EAUTH", "ENOAUTH", "EENVELOPE", "ETLS", "EREQUIRETLS", "EDNS"];
const FIRST_REFUSAL_CODE = 400;

interface MailError {
	code?: string;
	syscall?: string;
	responseCode?: number;
}

const unclear = new WeakSet<object>();

const neverArrived = ({ code, syscall, responseCode }: MailError): boolean =>
	BEFORE_THE_MESSAGE.includes(code ?? "") ||
	syscall === "connect" ||
	(responseCode ?? 0) >= FIRST_REFUSAL_CODE;

export const mayHaveArrived = (err: unknown): boolean =>
	typeof err === "object" && err !== null && unclear.has(err);

export const toEmailError = (err: unknown): HttpError => {
	const cause = (err ?? {}) as MailError;
	log.error("email", `failed ${cause.code ?? ""}`);
	if (neverArrived(cause)) return errors.emailFailed(REASONS[cause.code ?? ""] ?? UNKNOWN_REASON);
	const failure = errors.emailFailed(LOST_REASON);
	unclear.add(failure);
	return failure;
};
