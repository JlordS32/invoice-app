import { createTransport, type SendMailOptions } from "nodemailer";
import { env } from "@/config/env";
import { isLoopback } from "@/utils/host";

const CONNECT_TIMEOUT_MS = 15_000;
const SOCKET_TIMEOUT_MS = 30_000;

export interface MailTransport {
	sendMail(message: SendMailOptions): Promise<{ rejected?: unknown[] }>;
	close?(): void;
}

export const connect = (smtpUrl: string): MailTransport => {
	const url = new URL(smtpUrl);
	const setsTls = url.searchParams.has("ignoreTLS") || url.searchParams.has("requireTLS");
	if (url.protocol === "smtp:" && url.username && !setsTls && !isLoopback(url.hostname))
		url.searchParams.set("requireTLS", "true");
	return createTransport({
		url: url.toString(),
		connectionTimeout: CONNECT_TIMEOUT_MS,
		greetingTimeout: CONNECT_TIMEOUT_MS,
		socketTimeout: SOCKET_TIMEOUT_MS,
		disableFileAccess: true,
		disableUrlAccess: true,
	});
};

export const mailer = {
	open: (): MailTransport => connect(env.SMTP_URL ?? ""),
};
