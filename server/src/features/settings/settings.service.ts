import type { Currency, InvoicingSettings, Settings } from "@shared/contract";
import { inTransaction } from "@/db/client";
import { errors } from "@/utils/errors";
import { defaultSettings } from "./settings.defaults";
import { settingsRepository } from "./settings.repository";
import {
	BEFORE_DEMO_KEY,
	CLAIMED_KEY,
	DEMO_KEY,
	SENDING_KEY,
	type UnfinishedSend,
} from "./settings.stored";
import type { SettingsChange } from "./settings.validation";

const SECTIONS = ["business", "banking", "invoicing", "email", "template"] as const;

const stored = (key: string): Record<string, unknown> =>
	(settingsRepository.read(key) as Record<string, unknown> | undefined) ?? {};

export const formatNumber = (invoicing: InvoicingSettings, value: number): string =>
	`${invoicing.prefix}${String(value).padStart(invoicing.padding, "0")}`;

const claimedNumbers = (): string[] =>
	(settingsRepository.read(CLAIMED_KEY) as string[] | undefined) ?? [];

const unfinishedSends = (): UnfinishedSend[] =>
	(settingsRepository.read(SENDING_KEY) as UnfinishedSend[] | undefined) ?? [];

const startSending = (number: string, invoiceId: string): void =>
	settingsRepository.write(SENDING_KEY, [...unfinishedSends(), { number, invoiceId }]);

const endSending = (number: string): void => {
	const sends = unfinishedSends();
	const others = sends.filter((send) => send.number !== number);
	if (others.length < sends.length) settingsRepository.write(SENDING_KEY, others);
};

const beforeDemo = (): { key: string; value: unknown }[] =>
	(settingsRepository.read(BEFORE_DEMO_KEY) as { key: string; value: unknown }[] | undefined) ?? [];

const dropClaim = (number: string): void => {
	endSending(number);
	const claimed = claimedNumbers();
	if (claimed.includes(number))
		settingsRepository.write(CLAIMED_KEY, claimed.filter((other) => other !== number));
};

const firstFree = (invoicing: InvoicingSettings, from: number): number => {
	const claimed = new Set(claimedNumbers());
	let value = from;
	for (;;) {
		const number = formatNumber(invoicing, value);
		if (!claimed.has(number) && !settingsRepository.isNumberUsed(number)) return value;
		value += 1;
	}
};

const numbering = ({ invoicing: { prefix, padding, nextNumber } }: Settings) => [
	prefix,
	padding,
	nextNumber,
];

export const settingsService = {
	get(): Settings {
		const settings = defaultSettings(stored("business").currency as Currency | undefined);
		for (const section of SECTIONS) Object.assign(settings[section], stored(section));
		return settings;
	},

	update(change: SettingsChange): Settings {
		return inTransaction(() => {
			const before = this.get();
			const currency = change.business?.currency;
			if (
				currency &&
				currency !== before.business.currency &&
				(settingsRepository.hasIssuedInvoice() || unfinishedSends().length > 0)
			)
				throw errors.currencyLocked();

			for (const section of SECTIONS) {
				const part = change[section];
				if (!part) continue;
				const next = { ...stored(section), ...part };
				if (section === "business" && change.business?.address)
					Object.assign(next, {
						address: { ...before.business.address, ...change.business.address },
					});
				settingsRepository.write(section, next);
			}
			if (change.invoicing) {
				const { invoicing } = this.get();
				this.setNextNumber(firstFree(invoicing, invoicing.nextNumber));
			}
			return this.get();
		});
	},

	setNextNumber(nextNumber: number): void {
		settingsRepository.write("invoicing", { ...stored("invoicing"), nextNumber });
	},

	nextFree(): { value: number; number: string } {
		const { invoicing } = this.get();
		const value = firstFree(invoicing, invoicing.nextNumber);
		return { value, number: formatNumber(invoicing, value) };
	},

	useNumber(value: number, number: string): void {
		dropClaim(number);
		const { invoicing } = this.get();
		this.setNextNumber(firstFree(invoicing, Math.max(invoicing.nextNumber, value + 1)));
	},

	usedNumbers(): string[] {
		if (!this.isDemo()) return [...settingsRepository.invoiceNumbers(), ...claimedNumbers()];
		const claimed = beforeDemo().find(({ key }) => key === CLAIMED_KEY)?.value;
		return (claimed as string[] | undefined) ?? [];
	},

	unfinishedSends,

	startSending,

	endSending,

	claimNumber(value: number, number: string, invoiceId: string): () => void {
		this.useNumber(value, number);
		settingsRepository.write(CLAIMED_KEY, [...claimedNumbers(), number]);
		startSending(number, invoiceId);
		const after = JSON.stringify(numbering(this.get()));
		return () => {
			dropClaim(number);
			if (JSON.stringify(numbering(this.get())) === after) this.setNextNumber(value);
		};
	},

	isSetUp(): boolean {
		return this.get().business.displayName !== "";
	},

	isDemo(): boolean {
		return settingsRepository.read(DEMO_KEY) === true;
	},

	startDemo(): void {
		const before = settingsRepository.all();
		settingsRepository.clear();
		settingsRepository.write(BEFORE_DEMO_KEY, before);
		settingsRepository.write(DEMO_KEY, true);
	},

	endDemo(): void {
		const before = beforeDemo();
		settingsRepository.clear();
		for (const { key, value } of before) settingsRepository.write(key, value);
	},
};
