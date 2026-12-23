import { env, mailFromAddress } from "@/config/env";
import { settingsService } from "@/features/settings";
import { errors } from "@/utils/errors";
import { log } from "@/utils/log";
import { toHtml } from "./email.templates";
import { mailer } from "./email.transport";

export interface Attachment {
	filename: string;
	content: Buffer;
	contentType: string;
}

export interface OutgoingEmail {
	to: string[];
	cc: string[];
	subject: string;
	body: string;
	attachments: Attachment[];
}

const TLS_REASON = "The secure connection to the mail server failed. Check the port in SMTP_URL.";
const CONNECTION_REASON = "The mail server could not be reached. Check SMTP_URL and the internet connection.";
const REASONS: Record<string, string> = {
	EAUTH: "The mail server did not accept the user name or password in SMTP_URL.",
	ENOAUTH: "The mail server did not accept the user name or password in SMTP_URL.",
	EENVELOPE: "The mail server did not accept one of the addresses.",
	EMESSAGE: "The mail server did not accept the message.",
	ETLS: TLS_REASON,
	EREQUIRETLS: TLS_REASON,
	ESOCKET: CONNECTION_REASON,
	ECONNECTION: CONNECTION_REASON,
	ETIMEDOUT: CONNECTION_REASON,
	EDNS: CONNECTION_REASON,
	ECONNREFUSED: CONNECTION_REASON,
};
const UNKNOWN_REASON = "The mail server gave an error.";

const codeOf = (err: unknown): string => String((err as { code?: unknown } | null)?.code ?? "");

export const emailService = {
	isConfigured(): boolean {
		return Boolean(env.SMTP_URL && env.MAIL_FROM);
	},

	from(): string | null {
		return this.isConfigured() ? (env.MAIL_FROM ?? null) : null;
	},

	assertReady(): void {
		if (settingsService.isDemo()) throw errors.demoMode();
		if (!this.isConfigured()) throw errors.emailNotConfigured();
	},

	async send({ to, cc, subject, body, attachments }: OutgoingEmail): Promise<void> {
		this.assertReady();
		const { email, business } = settingsService.get();
		const replyTo = email.replyTo || business.email || undefined;
		const self = replyTo ?? mailFromAddress() ?? undefined;
		const transport = mailer.open();
		try {
			await transport.sendMail({
				from: env.MAIL_FROM,
				to,
				cc,
				bcc: email.bccSelf ? self : undefined,
				replyTo,
				subject,
				text: body,
				html: toHtml(body),
				attachments,
			});
		} catch (err) {
			const code = codeOf(err);
			log.error("email", `failed ${code}`);
			throw errors.emailFailed(REASONS[code] ?? UNKNOWN_REASON);
		} finally {
			transport.close?.();
		}
	},

	async sendTest(to: string): Promise<void> {
		await this.send({
			to: [to],
			cc: [],
			subject: "Invoice App test email",
			body: "Email from Invoice App works.",
			attachments: [],
		});
	},
};
