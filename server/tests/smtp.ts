import { createServer, type Server } from "node:net";
import type { AddressInfo } from "node:net";
import { env } from "@/config/env";

export interface ReceivedMail {
	from: string;
	to: string[];
	data: string;
}

export interface FakeSmtp {
	received: ReceivedMail[];
	refuse: (step: "RCPT" | "DATA" | null) => void;
	refuseAddresses: (...addresses: string[]) => void;
	hangUpAfterMessage: () => void;
	onMessage: (run: () => Promise<void> | void) => void;
	close: () => Promise<void>;
}

const address = (line: string) => /<([^>]*)>/.exec(line)?.[1] ?? "";

const listen = (server: Server): Promise<number> =>
	new Promise((resolve) =>
		server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port)),
	);

export const startSmtp = async (): Promise<FakeSmtp> => {
	const received: ReceivedMail[] = [];
	let refused: "RCPT" | "DATA" | null = null;
	let refusedAddresses: string[] = [];
	let hangsUp = false;
	let beforeReply: () => Promise<void> | void = () => undefined;

	const server = createServer((socket) => {
		let mail: ReceivedMail = { from: "", to: [], data: "" };
		let buffer = "";
		let readingData = false;
		const say = (text: string) => socket.write(`${text}\r\n`);
		const handle = (line: string) => {
			const verb = line.slice(0, 4).toUpperCase();
			if (verb === "EHLO") return say("250-fake\r\n250 AUTH PLAIN");
			if (verb === "AUTH") return say(line.includes(Buffer.from("\0user\0secret").toString("base64")) ? "235 ok" : "535 no");
			if (verb === "MAIL") mail = { from: address(line), to: [], data: "" };
			if (verb === "RCPT") {
				if (refused === "RCPT" || refusedAddresses.includes(address(line))) return say("550 unknown user");
				mail.to.push(address(line));
			}
			if (verb === "DATA") {
				readingData = true;
				return say("354 go");
			}
			if (verb === "QUIT") {
				say("221 bye");
				return socket.end();
			}
			return say("250 ok");
		};
		const finish = async () => {
			await beforeReply();
			if (refused === "DATA") return say("554 spam");
			received.push(mail);
			if (hangsUp) return socket.destroy();
			return say("250 queued");
		};
		say("220 fake");
		socket.on("error", () => undefined);
		socket.on("data", (chunk) => {
			buffer += chunk.toString("latin1");
			for (;;) {
				const end = buffer.indexOf(readingData ? "\r\n.\r\n" : "\r\n");
				if (end < 0) return;
				const part = buffer.slice(0, end);
				buffer = buffer.slice(end + (readingData ? 5 : 2));
				if (readingData) {
					readingData = false;
					mail.data = part;
					void finish();
				} else handle(part);
			}
		});
	});
	const port = await listen(server);
	env.SMTP_URL = `smtp://user:secret@127.0.0.1:${port}`;
	env.MAIL_FROM = "Studio <studio@example.com>";
	return {
		received,
		refuse: (step) => {
			refused = step;
		},
		refuseAddresses: (...addresses) => {
			refusedAddresses = addresses;
		},
		hangUpAfterMessage: () => {
			hangsUp = true;
		},
		onMessage: (run) => {
			beforeReply = run;
		},
		close: () => new Promise((resolve) => server.close(() => resolve())),
	};
};

export const plainText = (data: string): string => {
	const encoded = /Content-Type: text\/plain[\s\S]*?\r\n\r\n([\s\S]*?)\r\n--/.exec(data)?.[1] ?? data;
	return encoded.replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
};
