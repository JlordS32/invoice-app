import type { SendMailOptions } from "nodemailer";
import { env, mailFromAddress } from "@/config/env";
import { settingsService } from "@/features/settings";
import { errors } from "@/utils/errors";
import { newToken } from "@/utils/id";
import { REFUSED_REASON, toEmailError } from "./email.failures";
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

export interface MissedCopy {
	address: string;
	reason: string;
}

export interface Delivery {
	accepted: string[];
	missed: MissedCopy[];
	sendCopies: () => Promise<MissedCopy[]>;
}

const isIn = (list: unknown[], address: string): boolean =>
	list.some((other) => String(other).toLowerCase() === address.toLowerCase());

const refused = (address: string): MissedCopy => ({ address, reason: REFUSED_REASON });

const replyAddress = (): string | undefined => {
	const { email, business } = settingsService.get();
	return email.replyTo || business.email || undefined;
};

const ownAddress = (): string[] => {
	const own = replyAddress() ?? mailFromAddress();
	return settingsService.get().email.bccSelf && own ? [own] : [];
};

const post = async (message: SendMailOptions, to: string[]): Promise<string[]> => {
	const transport = mailer.open();
	try {
		const { rejected = [] } = await transport.sendMail({
			...message,
			envelope: { from: mailFromAddress() ?? undefined, to },
		});
		const missed = to.filter((address) => isIn(rejected, address));
		if (missed.length === to.length)
			throw Object.assign(new Error("Every address was refused."), { code: "EENVELOPE" });
		return missed;
	} catch (err) {
		throw toEmailError(err);
	} finally {
		transport.close?.();
	}
};

const postCopies = async (message: SendMailOptions, to: string[]): Promise<MissedCopy[]> => {
	if (to.length === 0) return [];
	try {
		return (await post(message, to)).map(refused);
	} catch (err) {
		const reason = (err as ReturnType<typeof toEmailError>).options.hint ?? "";
		return to.map((address) => ({ address, reason }));
	}
};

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

	async send({ to, cc, subject, body, attachments }: OutgoingEmail): Promise<Delivery> {
		this.assertReady();
		const copies = [...new Set([...cc, ...ownAddress()])].filter((copy) => !isIn(to, copy));
		const message: SendMailOptions = {
			from: env.MAIL_FROM,
			to,
			cc,
			replyTo: replyAddress(),
			messageId: `<${newToken()}@${mailFromAddress()?.split("@")[1]}>`,
			subject,
			text: body,
			html: toHtml(body),
			attachments,
		};
		const missed = await post(message, [...new Set(to)]);
		return {
			accepted: to.filter((address) => !isIn(missed, address)),
			missed: missed.map(refused),
			sendCopies: () => postCopies(message, copies),
		};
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
